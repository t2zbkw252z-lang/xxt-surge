// 醒图 (Xingtu) VIP 解锁 + 自动提取接口 - Surge 版
// 1) 把会员状态字段改成永久 VIP
// 2) 同时把所有命中响应体里带 vip/会员相关字段的 URL + 关键字段 print 到日志
// 3) 可选: 把命中 URL 追加写到本地 txt (需开启 script 写盘)

const DEBUG = true;              // 日志开关
const DUMP_PATH = "/root/dsh/xxt/hits.txt";  // 如果你想改成本机路径也行

let url = ($request && $request.url) ? $request.url : "";
let body = ($response && $response.body) ? $response.body : null;

if (!body) { $done({}); }
else {
  try {
    const obj = JSON.parse(body);
    let changed = false;

    const markVip = (d) => {
      if (!d || typeof d !== "object") return;
      if (!("is_vip" in d) && !("vip_type" in d) && !("has_purchased" in d)) return;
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

    if (obj.data) { markVip(obj.data); if (obj.data.data) markVip(obj.data.data); }
    else if (typeof obj === "object") markVip(obj);

    // 就算没改动也记录, 方便定位接口
    if (DEBUG) {
      const txt = JSON.stringify(obj);
      if (/"(is_vip|vip_type|has_purchased|vip|member|subscription)"/i.test(txt)) {
        console.log("[xingtu][seen] " + url);
        console.log("[xingtu][body] " + txt.slice(0, 400));
      }
    }
    if (changed) { body = JSON.stringify(obj); if (DEBUG) console.log("[xingtu][patched] " + url); }
  } catch (e) {}
  $done({ body });
}
