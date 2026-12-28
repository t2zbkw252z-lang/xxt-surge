// 醒图 (Xingtu) VIP 解锁 - Surge 响应脚本 v3
// 作用域：只处理 *.retouchpics.com 的响应（会员接口都在这个域）
// 逻辑：JSON 里任何位置出现会员相关字段（is_vip/vip_type/vip_status/member/privilege...）就改

const DEBUG = true;

let url = ($request && $request.url) ? $request.url : "";
let body = ($response && $response.body) ? $response.body : null;

if (!body) { $done({}); }
else {
  let obj;
  try { obj = JSON.parse(body); } catch (e) { $done({ body }); obj = undefined; }

  if (obj !== undefined) {
    const txt = JSON.stringify(obj);
    const hasVip = /"(is_vip|vip_type|vip_status|vip_level|vip_expire|vip_end|has_purchased|member_status|membership|subscription|privilege|benefit|is_member|is_vip_user)"/i.test(txt);

    if (DEBUG && hasVip) {
      console.log("[xingtu][seen] " + url);
      console.log("[xingtu][body] " + txt.slice(0, 800));
    }

    let changed = false;
    const walk = (d, depth) => {
      if (!d || typeof d !== "object" || depth > 6) return;
      if (Array.isArray(d)) { d.forEach(x => walk(x, depth + 1)); return; }

      // 布尔类字段
      ["is_vip","isVip","isVIP","is_member","isMember","is_subscribed","isSubscribed",
       "has_purchased","hasPurchased","is_vip_user","isVipUser","has_vip","hasVip"].forEach(k => {
        if (k in d && typeof d[k] === "boolean") { d[k] = true; changed = true; }
      });

      // 数值类字段
      if ("vip_type" in d) { d.vip_type = 1; changed = true; }
      if ("vip_status" in d) { d.vip_status = 1; changed = true; }
      if ("status" in d && typeof d.status === "number") { d.status = 1; changed = true; }
      if ("vip_level" in d) { d.vip_level = 2; changed = true; }
      if ("vip_expire" in d) { d.vip_expire = 4102415999; changed = true; }
      if ("vip_end" in d) { d.vip_end = 4102415999; changed = true; }
      if ("end_time" in d) { d.end_time = 4102415999; changed = true; }

      Object.keys(d).forEach(k => {
        if (d[k] && typeof d[k] === "object") walk(d[k], depth + 1);
      });
    };

    walk(obj, 0);
    if (changed) {
      body = JSON.stringify(obj);
      if (DEBUG) console.log("[xingtu][patched] " + url);
    }
  }
  $done({ body });
}
