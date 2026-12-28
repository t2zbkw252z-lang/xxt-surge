// 醒图 VIP 解锁 - 针对 /commerce/v1/subscription/user_info 的响应
// 结构: {ret, errmsg, response:"<json字符串>", sign, data:{...}}
// 改 data + response 里的会员字段（flag, start_time, end_time, vip_real_end, svip_end_time, cur_vip_level）

const DEBUG = true;

function patchMember(d) {
  if (!d || typeof d !== "object") return false;
  let changed = false;
  if ("flag" in d) { d.flag = true; changed = true; }
  if ("start_time" in d) { d.start_time = 1700000000; changed = true; }
  if ("end_time" in d) { d.end_time = 4102415999; changed = true; }
  if ("vip_real_end" in d) { d.vip_real_end = 4102415999; changed = true; }
  if ("svip_end_time" in d) { d.svip_end_time = 4102415999; changed = true; }
  if ("next_renewal_time" in d) { d.next_renewal_time = 0; changed = true; }
  if ("cur_vip_level" in d) { d.cur_vip_level = "1"; changed = true; }
  if ("is_group_vip" in d) { d.is_group_vip = false; changed = true; }
  if ("protect_svip" in d) { d.protect_svip = true; changed = true; }
  if ("protect_end_time" in d) { d.protect_end_time = 4102415999; changed = true; }
  if ("protect_expiring" in d) { d.protect_expiring = false; changed = true; }
  if ("uid_had_pay" in d) { d.uid_had_pay = true; changed = true; }
  if ("did_had_vip" in d) { d.did_had_vip = true; changed = true; }
  if ("free_trial" in d) { d.free_trial = false; changed = true; }
  if ("is_cancel_subscribe" in d) { d.is_cancel_subscribe = false; changed = true; }
  if ("subscribe_type" in d) { d.subscribe_type = "auto"; changed = true; }
  return changed;
}

let url = ($request && $request.url) ? $request.url : "";
let body = ($response && $response.body) ? $response.body : null;

if (body && /subscription\/user_info/i.test(url)) {
  try {
    const obj = JSON.parse(body);
    let changed = false;

    if (obj.data && typeof obj.data === "object") {
      changed = patchMember(obj.data) || changed;
    }
    // response 是 JSON 字符串，里面也有同一份数据
    if (typeof obj.response === "string") {
      try {
        const inner = JSON.parse(obj.response);
        if (inner && typeof inner === "object") {
          const c2 = patchMember(inner);
          if (c2) { obj.response = JSON.stringify(inner); changed = true; }
        }
      } catch (e) {}
    }

    if (DEBUG) {
      console.log("[xingtu][user_info] changed=" + changed + " via " + (changed ? "patched" : "unchanged"));
    }
    if (changed) body = JSON.stringify(obj);
  } catch (e) {
    if (DEBUG) console.log("[xingtu][err] " + e);
  }
}
$done({ body });
