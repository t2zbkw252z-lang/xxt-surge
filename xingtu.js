// 醒图 (Xingtu) 探测脚本 - 只记录不修改，找出真正的会员接口
const DEBUG = true;

let url = ($request && $request.url) ? $request.url : "";
let body = ($response && $response.body) ? $response.body : null;

if (!body) { $done({}); }
else {
  try {
    const obj = JSON.parse(body);
    const txt = JSON.stringify(obj);
    // 打印所有 retouchpics 接口的 URL + 前 300 字，方便找出会员接口
    if (DEBUG) {
      console.log("[xingtu][url] " + url);
      console.log("[xingtu][body] " + txt.slice(0, 300));
    }
  } catch (e) {}
  $done({ body });
}
