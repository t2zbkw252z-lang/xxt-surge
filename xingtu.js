// 醒图 (Xingtu) VIP 解锁 - Surge 响应脚本 v2
// 策略：只记录（不改），除非响应里确实出现会员字段（is_vip 等）才改
// 这样不会再误改 ticket_guard 这类无关接口

const DEBUG = true;

let url = ($request && $request.url) ? $request.url : "";
let body = ($response && $response.body) ? $response.body : null;

if (!body) { $done({}); }
else {
  try {
    const obj = JSON.parse(body);
    const txt = JSON.stringify(obj);

    // 只把含会员关键字的响应记下来（写日志），方便定位接口
    if (DEBUG && /"(is_vip|vip_type|has_purchased|vip_status|member_status|subscription|privilege|benefit)/i.test(txt)) {
      console.log("[xingtu][seen] " + url);
      console.log("[xingtu][body] " + txt.slice(0, 600));
    }

    // 仅在响应里真的存在会员字段时才改写
    let changed = false;
    const markVip = (d) => {
      if (!d || typeof d !== "object") return;
      if (!("is_vip" in d) && !("vip_type" in d) && !("has_purchased" in d) && !("vip_status" in d)) return;
      d.is_vip = true;
      d.vip_type = 1;
      d.end_time = 4102415999;
      d.has_purchased = true;
      d.status = 1;
      if (d.subscription && typeof d.subscription === "object") {
        d.subscription.is_vip = true;
        d.subscription.status = 1;
        d.subscription.end_time = 4102415999;
      }
      changed = true;
    };
    if (obj && obj.data) { markVip(obj.data); if (obj.data.data) markVip(obj.data.data); }
    else if (obj && typeof obj === "object") markVip(obj);

    if (changed) {
      body = JSON.stringify(obj);
      console.log("[xingtu][patched] " + url);
    }
  } catch (e) {}
  $done({ body });
}
