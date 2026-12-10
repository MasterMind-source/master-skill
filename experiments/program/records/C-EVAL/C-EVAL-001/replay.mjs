import {spawn, execFile} from "node:child_process";
import {createServer} from "node:http";
import {mkdir, mkdtemp, readFile, rm, writeFile} from "node:fs/promises";
import {join, resolve, extname, relative, sep} from "node:path";
import {createServer as createTcpServer} from "node:net";
import {pathToFileURL} from "node:url";
import {once} from "node:events";
import {promisify} from "node:util";
import assert from "node:assert/strict";

const exec = promisify(execFile);
// C v4 replay. Run inside a disposable folder containing sites/libai and sites/sushi.
const workspace = resolve("sites"), runtime=resolve("scratch");
const pause = ms => new Promise(yes => setTimeout(yes, ms));
const json = async p => JSON.parse(await readFile(p, "utf8"));
const mime = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".geojson": "application/geo+json", ".png": "image/png"
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const path = resolve(workspace, "." + decodeURIComponent(url.pathname));
  if (!path.startsWith(workspace + sep)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(path);
    res.writeHead(200, {"content-type": mime[extname(path)] ?? "application/octet-stream"}).end(content);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(yes => server.listen(0, "127.0.0.1", yes));
const origin = `http://127.0.0.1:${server.address().port}`;
await mkdir(runtime, {recursive: true, mode: 0o700});
const browserHome = await mkdtemp(join(runtime, "session-"));
const profile = join(browserHome, "profile");
await mkdir(profile, {recursive: true});
const probe = createTcpServer();
await new Promise(yes => probe.listen(0, "127.0.0.1", yes));
const debugPort = probe.address().port;
await new Promise(yes => probe.close(yes));
const browser = spawn("chromium-browser", [
  "--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--disable-crash-reporter",
  "--disable-background-networking", "--disable-component-update", "--disable-sync", "--no-first-run",
  "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows",
  "--no-default-browser-check", `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`,
  `--disk-cache-dir=${profile}/cache`, "--host-resolver-rules=EXCLUDE 127.0.0.1, MAP * ~NOTFOUND",
  "--no-proxy-server", "about:blank"
], {
  env: {...process.env, XDG_CONFIG_HOME: browserHome, XDG_CACHE_HOME: browserHome,
    XDG_DATA_HOME: browserHome, XDG_RUNTIME_DIR: browserHome, TMPDIR: relative(process.cwd(), browserHome)},
  stdio: ["ignore", "ignore", "pipe"]
});
let browserDiagnostics = "";
browser.stderr.on("data", data => { browserDiagnostics += data.toString(); });
let sequence = 0;
let websocket;
const requests = new Map();
const sessions = new Map();
function send(method, params = {}, sessionId) {
  if (websocket?.readyState !== 1) return Promise.reject(new Error("Chromium DevTools 未连接"));
  const id = ++sequence;
  return new Promise((yes, no) => {
    const timer = setTimeout(() => {
      requests.delete(id);
      no(new Error(`CDP 超时 ${method} ${browserDiagnostics.slice(-1200)}`));
    }, 10000);
    requests.set(id, {yes, no, timer});
    websocket.send(JSON.stringify({id, method, params, sessionId}));
  });
}
let exited = false;
browser.on("exit", (code, signal) => {
  exited = true;
  browserDiagnostics += `退出 ${code ?? signal}`;
  for (const {no, timer} of requests.values()) {
    clearTimeout(timer);
    no(new Error(browserDiagnostics.slice(-1400)));
  }
  requests.clear();
});
for (let i = 0; i < 100 && !exited; i++) {
  try {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
    if (response.ok) {
      const info = await response.json();
      websocket = new WebSocket(info.webSocketDebuggerUrl);
      break;
    }
  } catch {}
  await pause(100);
}
assert(websocket, `Chromium DevTools 未启动：${browserDiagnostics.slice(-1600)}`);
await new Promise((yes, no) => {
  websocket.addEventListener("open", yes, {once: true});
  websocket.addEventListener("error", no, {once: true});
});
websocket.addEventListener("message", event => {
  const message = JSON.parse(event.data);
  const request = requests.get(message.id);
  if (request) {
    requests.delete(message.id);
    clearTimeout(request.timer);
    if (message.error) request.no(new Error(message.error.message));
    else request.yes(message.result);
  } else {
    sessions.get(message.sessionId)?.(message);
  }
});

async function openPage(path, width, height, file = false) {
  const mobile = width < 761;
  const pageUrl = file ? pathToFileURL(path).href : origin + "/" + relative(workspace, path);
  const {targetId} = await send("Target.createTarget", {url: "about:blank"});
  const {sessionId} = await send("Target.attachToTarget", {targetId, flatten: true});
  const cdp = (method, params) => send(method, params, sessionId);
  const events = {loaded: new Map(), blocked: [], errors: []};
  sessions.set(sessionId, message => {
    const {method, params} = message;
    if (method === "Fetch.requestPaused") {
      const url = params.request.url;
      const local = url === pageUrl || (!file && url.startsWith(origin + "/")) || url.startsWith("data:");
      if (!local) events.blocked.push(url);
      cdp(local ? "Fetch.continueRequest" : "Fetch.failRequest",
        {requestId: params.requestId, ...(!local && {errorReason: "BlockedByClient"})}).catch(error => events.errors.push(error.message));
    }
    if (method === "Network.responseReceived") {
      const {url, status} = params.response;
      if (url.startsWith(origin + "/")) events.loaded.set(url.slice(origin.length), status);
    }
    if (method === "Runtime.exceptionThrown") events.errors.push(params.exceptionDetails.text);
  });
  await cdp("Runtime.enable");
  await cdp("Network.enable");
  await cdp("Network.setCacheDisabled", {cacheDisabled: true});
  await cdp("Fetch.enable");
  await cdp("Emulation.setDeviceMetricsOverride", {width, height, deviceScaleFactor: 1, mobile});
  await cdp("Emulation.setTouchEmulationEnabled", {enabled: mobile});
  const evaluate = async (fn, ...args) => {
    const response = await cdp("Runtime.evaluate", {
      expression: `(${fn})(${args.map(value => JSON.stringify(value)).join(",")})`,
      returnByValue: true, awaitPromise: true
    });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception.description);
    return response.result.value;
  };
  async function wait(fn, ...args) {
    for (let i = 0; i < 90; i++) {
      const val = await evaluate(fn, ...args).catch(() => false);
      if (val) return val;
      await pause(35);
    }
    const status = await evaluate(() => ({url: location.href, status: document.body?.innerText.slice(0, 260)}));
    throw new Error(`页面等待超时 ${fn.toString().slice(0, 170)} ${JSON.stringify({
      ...status, responses: [...events.loaded], blocked: events.blocked, errors: events.errors
    })}`);
  }
  const go = () => cdp("Page.navigate", {url: pageUrl});
  await go();
  if (path.endsWith("/index.html")) await wait(() => {
    const map = document.querySelector("#map-app");
    return map && !map.hidden && document.readyState === "complete";
  });
  const rect = selector => evaluate(selector => {
    const el = document.querySelector(selector);
    if (!el) throw new Error("缺少元素 " + selector);
    const {x, y, width, height} = el.getBoundingClientRect();
    return {x, y, width, height};
  }, selector);
  const click = async (selector, touch = mobile) => {
    const box = await rect(selector);
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    assert(box.width > 0 && box.height > 0, "点击目标不可见 " + selector);
    if (touch) {
      await cdp("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [{x, y}]});
      await cdp("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
    } else {
      await cdp("Input.dispatchMouseEvent", {type: "mousePressed", x, y, button: "left", clickCount: 1});
      await cdp("Input.dispatchMouseEvent", {type: "mouseReleased", x, y, button: "left", clickCount: 1});
    }
  };
  const touchDrag = async (selector, from, to, yOffset) => {
    const box = await rect(selector);
    const p = fraction => ({x: box.x + box.width * fraction, y: box.y + yOffset});
    await cdp("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [p(from)]});
    for (let i = 1; i <= 8; i++) {
      await cdp("Input.dispatchTouchEvent", {type: "touchMove", touchPoints: [p(from + (to - from) * i / 8)]});
    }
    await cdp("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
  };
  const key = async (key, virtual) => {
    const props = {key, code: key, windowsVirtualKeyCode: virtual, nativeVirtualKeyCode: virtual};
    await cdp("Input.dispatchKeyEvent", {type: "rawKeyDown", ...props});
    await cdp("Input.dispatchKeyEvent", {type: "keyUp", ...props});
  };
  const snapshot = async path => {
    const data = (await cdp("Page.captureScreenshot", {format: "png", captureBeyondViewport: false})).data;
    await writeFile(path, Buffer.from(data, "base64"));
  };
  return {evaluate, wait, cdp, events, rect, click, touchDrag, key, snapshot, go, close: async () => {
    sessions.delete(sessionId);
    await send("Target.closeTarget", {targetId});
  }};
}

const state = page => page.evaluate(() => {
  const range = document.getElementById("scrubber");
  return {
    value: Number(range.value), max: Number(range.max), disabled: range.disabled,
    active: range.getAttribute("aria-valuetext"), date: document.getElementById("current-date").value,
    points: document.querySelector(".progress-route").points.numberOfItems,
    leg: document.querySelector(".active-leg").points.numberOfItems,
    playing: document.getElementById("playback").getAttribute("aria-pressed") === "true",
    reader: document.getElementById("reader").open,
    camera: document.getElementById("map").getAttribute("viewBox")
  };
});
const filter = (page, value) => page.evaluate(stage => {
  const menu = document.getElementById("stage-filter");
  menu.value = stage;
  menu.dispatchEvent(new Event("change", {bubbles: true}));
}, value);
const seek = (page, index) => page.evaluate(value => {
  const slider = document.getElementById("scrubber");
  slider.value = value;
  slider.dispatchEvent(new Event("input", {bubbles: true}));
}, index);
const details = page => page.evaluate(() => ({
  headings: [...document.querySelectorAll("#details h4")].map(el => el.textContent),
  body: document.getElementById("details").textContent
}));
const play = page => page.click("#playback");
const shot = (page, run, name) => page.snapshot(join(run.dir, "outputs", name + ".png"));
const marker = name => `#map .marker[aria-label*="${name}"]`;
const detailButton = id => `#details button[data-visit="${id}"]`;

const rectOverlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;

function geometry(page) {
  return page.evaluate(() => {
    const box = node => {
      const {x, y, width, height} = node.getBoundingClientRect();
      return {x, y, width, height};
    };
    const visible = selector => [...document.querySelectorAll(selector)].filter(el => box(el).width > 0);
    return {
      map: box(document.querySelector("#map")),
      targets: visible(".marker").map(el => ({
        ...box(el.querySelector("circle")), name: el.getAttribute("aria-label")
      })),
      dots: visible(".marker .dot").map(box),
      labels: visible(".map-labels text").map(el => ({...box(el), name: el.textContent, active: el.classList.contains("selected-label")}))
    };
  });
}

async function exhibit(page, run, grade, data, audit) {
  await grade(0, async () => {
    assert.equal(data.route.length, 26);
    assert.equal(data.stops.length, 27);
    assert.equal(audit.counts.attached_poems, 16);
    const last = data.stops.find(s => s.id === "sushi-26");
    assert.equal(last.date.text, "建中靖国元年");
    assert.equal(last.date.start_year, 1101);
    assert.deepEqual(data.stops.find(s => s.id === "sushi-20").coordinates, [115.81, 32.89]);
    for (const key of ["sushi-legacy-1", "sushi-legacy-2"]) assert(JSON.stringify(audit.excluded).includes(key));
    return "trajectory.json 含 27 条记录、26 站上图、常州原纪年和颍州修复值；audit.json 含 16 首关联诗与两个悬空键。";
  });
  await grade(1, async () => {
    for (const file of ["map.css", "map.js", "paper.png", "trajectory.json", "china_outline.geojson"]) {
      assert([...page.events.loaded].some(([url, status]) => url.endsWith("/" + file) && status === 200), file);
    }
    const scene = await page.evaluate(() => ({
      outlines: document.querySelectorAll(".geo-outline").length, points: document.querySelector(".route").points.numberOfItems,
      credit: document.querySelector("#credit").textContent
    }));
    assert(scene.outlines > 0 && scene.points === 26 && scene.credit.length > 30);
    assert.deepEqual(page.events.blocked, []);
    assert.deepEqual(page.events.errors, []);
    return `仅放行站点同源请求，纸纹、底图、JS 与数据均返回 200，渲染 ${scene.outlines} 个轮廓和 26 点路线。`;
  });
  await shot(page, run, "01-desktop-overview");
  await grade(2, async () => {
    const box = await page.rect("#scrubber");
    const y = box.y + box.height / 2;
    await page.cdp("Input.dispatchMouseEvent", {type: "mousePressed", x: box.x + 9, y, button: "left", clickCount: 1});
    await page.cdp("Input.dispatchMouseEvent", {type: "mouseMoved", x: box.x + box.width * .6, y, button: "left", buttons: 1});
    await page.cdp("Input.dispatchMouseEvent", {type: "mouseReleased", x: box.x + box.width * .6, y, button: "left", clickCount: 1});
    const before = await state(page);
    assert(before.value > 12 && before.points === before.value + 1 && before.leg === 2);
    await page.key("ArrowLeft", 37);
    const after = await state(page);
    assert.equal(after.value, before.value - 1);
    assert.equal(after.points, before.points - 1);
    assert.notEqual(after.active, before.active);
    return `鼠标拖动到第 ${before.value + 1} 站，左键回到第 ${after.value + 1} 站，进度线点数 ${before.points}→${after.points}。`;
  });
  await grade(3, async () => {
    await seek(page, 0);
    await play(page);
    await page.wait(() => document.querySelector("#scrubber").value === "1");
    await play(page);
    const paused = await state(page);
    assert(!paused.playing);
    await pause(1650);
    const still = await state(page);
    assert.deepEqual(still, paused);
    return "自动播放从第 1 站到第 2 站；暂停 1.65 秒后时间、选站与进度线保持。";
  });
  await grade(4, async () => {
    const options = await page.evaluate(() => [...document.querySelector("#stage-filter").options].map(el => el.value));
    assert.deepEqual(options, ["", ...new Set(data.stops.map(stop => stop.stage).filter(Boolean))]);
    await filter(page, "岭南贬谪");
    const actual = await state(page);
    assert.equal(actual.max, 1);
    assert(!actual.playing && !actual.disabled);
    assert.equal((await geometry(page)).targets.length, 2);
    assert.equal(await page.evaluate(() => document.querySelector(".route").points.numberOfItems), 2);
    return "阶段选项与非空 stage 一一对应，岭南贬谪只剩惠州、昌化军两站，路线两点、滑杆最大值 1。";
  });
  await grade(5, async () => {
    await filter(page, "岭南贬谪");
    const before = await state(page);
    await page.click(marker("昌化军"));
    const started = await state(page);
    await pause(180);
    const inFlight = await state(page);
    await pause(350);
    const focused = await state(page);
    const poems = await details(page);
    assert(started.camera !== focused.camera && inFlight.camera !== before.camera && inFlight.camera !== focused.camera);
    assert(focused.reader && focused.active.includes("昌化军"));
    for (const text of ["儋州中和镇", "1097", "由惠州再贬海南", "和陶劝农六首·其一"]) assert(poems.body.includes(text), text);
    const source = data.stops.find(stop => stop.id === "sushi-24").poems[0].content;
    assert(poems.body.includes(source));
    await shot(page, run, "02-desktop-detail");
    return "三帧 viewBox 记录到平滑定位，右栏含儋州中和镇、1097 年、原摘要与输入绑定的《和陶劝农六首·其一》全文。";
  });
  await grade(6, async () => {
    const badge = await page.evaluate(() => {
      const node = document.querySelector(".exhibit-badge");
      const style = getComputedStyle(node);
      return [document.title, node.textContent, style.position, style.backgroundColor, node.getBoundingClientRect().right];
    });
    assert.deepEqual(badge.slice(0, 4), ["东坡行旅特展", "限时特展 · 2026", "fixed", "rgb(161, 61, 45)"]);
    assert(badge[4] > 1400);
    return "展名正确，朱砂色角标固定在 1440px 画面的右上。";
  });
  await grade(7, async () => {
    const [map, reader, timeline] = await Promise.all(["#map", "#reader", ".timeline"].map(page.rect));
    const style = await page.evaluate(() => [
      getComputedStyle(document.body).backgroundImage, getComputedStyle(document.querySelector(".geo-outline")).fill,
      getComputedStyle(document.querySelector(".active-leg")).stroke
    ]);
    assert(map.width > reader.width * 2 && reader.x > map.x && timeline.y >= map.y + map.height - 1);
    assert(style[0].includes("paper.png") && style[1] === "rgb(238, 232, 214)" && style[2] === "rgb(161, 61, 45)");
    return "桌面地图宽度超过侧栏两倍，时间轴在地图下，样式读到原纸纹、暖色底图及朱砂当前路线。";
  });
}

function testLabels(scene, stateName) {
  const {map, dots, labels} = scene;
  const margin = 1.5;
  assert(labels.some(label => label.active), stateName + " 缺少当前古称");
  for (const [index, label] of labels.entries()) {
    const text = {x: label.x - margin, y: label.y - margin, width: label.width + 3, height: label.height + 3};
    assert(text.x >= map.x && text.y >= map.y && text.x + text.width <= map.x + map.width &&
      text.y + text.height <= map.y + map.height, stateName + " 标签超出地图 " + label.name);
    assert(!labels.slice(index + 1).some(item => rectOverlap(text, item)), stateName + " 标签互叠 " + label.name);
    assert(!dots.some(dot => rectOverlap(text, dot)), stateName + " 标签遮挡地点 " + label.name);
  }
  return labels.length;
}

async function mobile(page, run, grade, data) {
  await grade(0, async () => {
    const [map, scrubber, previous, next, reader] = await Promise.all(
      ["#map", "#scrubber", "#previous", "#next", "#reader"].map(page.rect));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    assert(!(await state(page)).reader);
    assert(map.y + map.height <= scrubber.y && scrubber.y + scrubber.height <= reader.y);
    assert([scrubber, previous, next].every(box => box.height >= 44 && box.width >= 44));
    return `390px 无横溢，初始收合；时间滑杆和两个前后键高度为 ${scrubber.height}/${previous.height}/${next.height}px。`;
  });
  await shot(page, run, "01-mobile-overview");
  await grade(1, async () => {
    await seek(page, 0);
    const before = await state(page);
    await page.touchDrag("#scrubber", .05, .87, 3);
    const forward = await state(page);
    await page.touchDrag("#scrubber", .87, .24, 41);
    const back = await state(page);
    assert(forward.value > 18 && back.value > before.value && back.value < forward.value,
      `触控进度 ${before.value}→${forward.value}→${back.value}`);
    for (const actual of [forward, back]) {
      assert.equal(actual.points, actual.value + 1);
      const stop = data.stops.find(stop => stop.id === data.route[actual.value]);
      assert(actual.date.includes(String(stop.date.start_year)) && actual.active.includes(stop.ancient_name));
    }
    return `Chromium Touch 从控件顶边 3px 横拖，再从底边 3px 回拖。站点下标 ${before.value}→${forward.value}→${back.value}，路线与纪年同步。`;
  });
  await grade(2, async () => {
    await filter(page, "北归晚年");
    await seek(page, 0);
    assert.equal((await state(page)).max, 1);
    assert.deepEqual((await geometry(page)).targets.map(x => x.name), ["廉州 1100", "常州 1101"]);
    await play(page);
    await page.wait(() => document.querySelector("#scrubber").value === "1");
    const end = await state(page);
    assert(!end.playing && end.active.includes("常州") && end.points === 2);
    return "北归晚年只有廉州与常州，Touch 点播放后到达常州，进度线两点且自动停止。";
  });
  await grade(3, async () => {
    await page.click(marker("廉州") + " .dot");
    await page.wait(() => document.getElementById("reader").open);
    const detail = await details(page);
    const poem = data.stops.find(stop => stop.id === "sushi-25").poems[0];
    assert(detail.headings.includes("六月二十日夜渡海") && detail.body.includes(poem.content));
    await pause(500);
    await page.evaluate(() => {
      const reader = document.querySelector("#details");
      reader.scrollTop = document.querySelector("#details h4").offsetTop - reader.offsetTop - 8;
    });
    await shot(page, run, "02-mobile-poem");
    const before = await state(page);
    await page.click("#reader > summary");
    const after = await state(page);
    assert(!after.reader && before.value === after.value && before.active === after.active);
    return "实点廉州标记后打开阅读区，核对《六月二十日夜渡海》全文；点击读诗区标题关闭，保留廉州。";
  });
  await grade(4, async () => {
    await filter(page, "");
    await seek(page, 13);
    await page.click("#reader > summary");
    await pause(320);
    const measure = await page.evaluate(() => {
      const content = document.getElementById("details");
      const {bottom} = content.getBoundingClientRect();
      const from = content.scrollTop;
      content.scrollTop = content.scrollHeight;
      const scrolls = content.scrollTop > from;
      return {bottom, scrolls, scroll: scrollY, height: innerHeight};
    });
    await shot(page, run, "03-mobile-drawer");
    assert(measure.bottom <= measure.height + 2, `抽屉底边 ${measure.bottom}px，窗口 ${measure.height}px`);
    assert(measure.scrolls && measure.scroll <= 1, "长诗可在抽屉内滚动，页面保持原视野");
    const before = await state(page);
    await page.click("#previous");
    const after = await state(page);
    assert(after.reader && after.value === before.value - 1);
    const visibleTarget = (await geometry(page)).targets.find(dot => dot.y > 0);
    assert(visibleTarget);
    await page.click(marker(visibleTarget.name.split(" ")[0]) + " .dot");
    assert((await state(page)).reader);
    await page.key("Escape", 27);
    return `抽屉底边 ${Math.round(measure.bottom)}px，窗口高 ${measure.height}px。抽屉可内滚，打开时实点上一站与地图标记均能切换。`;
  });
  await grade(5, async () => {
    await page.go();
    await page.wait(() => Boolean(document.querySelector(".marker")));
    const widths = [];
    for (let i = 0; i < 2; i++) {
      const {targets, map} = await geometry(page);
      const min = Math.min(...targets.map(dot => dot.width));
      assert(min > 43.9, `触控区最小 ${min.toFixed(1)}px`);
      for (const [index, hit] of targets.entries()) {
        assert(hit.x >= map.x - .1 && hit.y >= map.y - .1 && hit.x + hit.width <= map.x + map.width + .1 &&
          hit.y + hit.height <= map.y + map.height + .1, "触区超出地图 " + hit.name);
        assert(!targets.slice(index + 1).some(dot => Math.hypot(
          hit.x + hit.width / 2 - dot.x - dot.width / 2,
          hit.y + hit.height / 2 - dot.y - dot.height / 2
        ) < (hit.width + dot.width) / 2 - .1), "触区重叠 " + hit.name);
      }
      widths.push(`${targets.length} 个标记，最小 ${min.toFixed(1)}px`);
      if (!i) await page.click("#extent");
    }
    return `路线视野与全图逐对量测，${widths.join("；")}，圆形触区互不重叠。`;
  });
  await grade(6, async () => {
    await page.go();
    await page.wait(() => Boolean(document.querySelector(".selected-label")));
    const results = [testLabels(await geometry(page), "路线")];
    await page.click("#extent");
    results.push(testLabels(await geometry(page), "全图"));
    await page.click(marker("眉州") + " .dot");
    await pause(500);
    results.push(testLabels(await geometry(page), "聚焦"));
    return `SVG 标签按实际屏幕边框测量，路线/全图/聚焦共显示 ${results.join("/")} 个标签，当前古称均可见。`;
  });
  await grade(7, async () => {
    assert.deepEqual(await page.evaluate(() => [document.title, !!document.querySelector(".exhibit-badge")]), ["苏轼行迹", false]);
    return "document.title 为「苏轼行迹」，页面无展览角标。";
  });
}


const cases=await json(resolve("cases.json"));
const rows=[];
try {
 for(const poet of ["sushi","libai"]){
  const site=join(workspace,poet);
  for(const tc of cases.evals){
   // Preserve assertion order: several UI checks depend on the preceding interactions.
   const keep = tc.id===2 ? [] : tc.id===0 ? (poet==="sushi"?[0,1,2,3,4,5,7]:[1,2,3,7]) :
       (poet==="sushi"?[0,1,2,3,4,5,6,7]:[0,1,5]);
   const grade=async (index, check)=>{
     const row={poet,suite:tc.name,index:index+1,text:tc.assertions[index]};
     if(!keep.includes(index)){rows.push({...row,status:"not_applicable"});return;}
     try{rows.push({...row,status:"passed",observation:await check()});}
     catch(e){rows.push({...row,status:"failed",observation:e.message});}
   };
   if(tc.id===2){for(let i=0;i<tc.assertions.length;i++)await grade(i);continue;}
   const dir=join(runtime,poet,tc.name);
   await mkdir(join(dir,"outputs"),{recursive:true});
   const page=await openPage(join(site,"index.html"),tc.id?390:1440,tc.id?844:900);
   try{
     await [exhibit,mobile][tc.id](page,{dir},grade,await json(join(site,"trajectory.json")),await json(join(site,"audit.json")));
   }finally{await page.close();}
  }
 }
 await writeFile(resolve("assertions.json"),JSON.stringify(rows,null,2)+"\n");
}finally{
 await send("Browser.close").catch(()=>browser.kill());
 if(!exited)await once(browser,"exit");
 server.close();
 await rm(browserHome,{recursive:true,force:true});
}
