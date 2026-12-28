// 醒图 VIP 解锁 - Surge 响应脚本
// 命中 *.retouchpics.com 和 *.ulikecam.com 的响应，递归改写会员字段
const DEBUG = true;

let url = ($request && $request.url) ? $request.url : "";
let body = ($response && $response.body) ? $response.body : null;

if (!body) { $done({}); }
else {
  let obj;
  try { obj = JSON.parse(body); } catch (e) { $done({ body }); obj = undefined; }

  if (obj !== undefined) {
    const txt = JSON.stringify(obj);
    const looksVip = /"(is_vip|vip_type|vip_status|vip_level|vip_expire|vip_end|vip_end_time|has_purchased|member_status|membership_type|is_member|is_vip_user|is_subscribed|is_svip|svip|subscribe_status|subscription_status|privilege|benefit)/i.test(txt);

    if (DEBUG && (looksVip || /subscription|benefit|privilege|vip|member/i.test(url))) {
      console.log("[xingtu][seen] " + url.split("?")[0]);
      console.log("[xingtu][body] " + txt.slice(0, 700));
    }

    let changed = false;
    const walk = (d, depth) => {
      if (!d || typeof d !== "object" || depth > 8) return;
      if (Array.isArray(d)) { d.forEach(x => walk(x, depth + 1)); return; }

      // 布尔字段 -> true
      ["is_vip","isVip","isVIP","is_member","isMember","is_subscribed","isSubscribed",
       "has_purchased","hasPurchased","is_vip_user","isVipUser","has_vip","hasVip",
       "is_svip","isSvip","isSVIP","is_vip_active","vip_active"].forEach(k => {
        if (k in d && typeof d[k] === "boolean") { d[k] = true; changed = true; }
      });

      // 数值/状态字段
      if ("vip_type" in d) { d.vip_type = 1; changed = true; }
      if ("vip_status" in d) { d.vip_status = 1; changed = true; }
      if ("vip_level" in d) { d.vip_level = 2; changed = true; }
      if ("vip_expire" in d) { d.vip_expire = 4102415999; changed = true; }
      if ("vip_end" in d) { d.vip_end = 4102415999; changed = true; }
      if ("vip_end_time" in d) { d.vip_end_time = 4102415999; changed = true; }
      if ("subscribe_status" in d) { d.subscribe_status = 1; changed = true; }
      if ("subscription_status" in d) { d.subscription_status = 1; changed = true; }
      if ("member_status" in d) { d.member_status = 1; changed = true; }
      if ("status" in d && typeof d.status === "number" && depth > 0) { d.status = 1; changed = true; }
      if ("end_time" in d) { d.end_time = 4102415999; changed = true; }

      Object.keys(d).forEach(k => { if (d[k] && typeof d[k] === "object") walk(d[k], depth + 1); });
    };
    walk(obj, 0);

    if (changed) {
      body = JSON.stringify(obj);
      console.log("[xingtu][patched] " + url.split("?")[0]);
    }
  }
  $done({ body });
}
