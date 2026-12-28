// 醒图接口探测脚本：自动把每个接口的 URL 和「关键字段名」打到日志，不用人肉找
const DEBUG = true;

const KEY_RE = /(vip|svip|member|privilege|benefit|subscrib|pay|order|entitle|rights)/i;

let url = ($request && $request.url) ? $request.url : "";
let body = ($response && $response.body) ? $response.body : null;

if (!body) { $done({}); }
else {
  try {
    const obj = JSON.parse(body);
    const hits = new Set();
    const walk = (d, depth, path) => {
      if (!d || typeof d !== "object" || depth > 8) return;
      if (Array.isArray(d)) { d.slice(0,3).forEach(x => walk(x, depth+1, path+"[]")); return; }
      for (const k of Object.keys(d)) {
        if (KEY_RE.test(k)) {
          const v = d[k];
          hits.add(path+"."+k+"="+(typeof v === "object" ? "[obj]" : String(v).slice(0,40)));
        }
        if (d[k] && typeof d[k] === "object") walk(d[k], depth+1, path+"."+k);
      }
    };
    walk(obj, 0, "$");
    if (hits.size) {
      console.log("[xingtu][hit] " + url.split("?")[0]);
      console.log("[xingtu][fields] " + [...hits].slice(0, 25).join(" | "));
    }
  } catch (e) {}
  $done({ body });
}
