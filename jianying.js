// 剪映 (CapCut) iOS VIP 解锁 - Surge 请求脚本
// 来源: yqc007/Hausd0rff VideoFusionVipCrack.js (2023, 针对 9.8.2)
// 作用: 对剪映会员/导出/特效校验接口, 补上脚本写死的客户端请求头 (x-At-Auth / x-Tt-Token / x-tt-trace-id / User-Agent)
// 注意: 这些值是按 9.8.2 写死的, 22.7.0 上可能无效; 无效时看日志里的 [jy] 行, 把真实请求头抓出来再说

const DEBUG = true;

const HEADERS = {
  "x-tt-trace-id": "00-012283520c1c6ec58c9e6791183206ef-012283520c1c6ec5-01",
  "x-At-Auth": "9c39f38466164f32a6a30d0d7b844ab9",
  "x-Tt-Token": "00a9277e3ae82b3aa43ef76c195e6f701601418b24287a28466750a79f1d590b47b2f7a8dc3f837e6703f27f0b379a969f5912c37338c1418b5377ff3f48884ae19129803443f6dac5b3eff94740719889f5492a3c2dc92336d576e6ae71b81922f15-1.0.1",
  "User-Agent": "VideoFusion 9.8.2 rv:9.8.2.12 (iPhone; iOS 14.2; zh_CN) Cronet"
};

let url = ($request && $request.url) ? $request.url : "";
let headers = ($request && $request.headers) ? Object.assign({}, $request.headers) : {};

if (DEBUG) console.log("[jy][req] " + url);

Object.keys(HEADERS).forEach(k => { headers[k] = HEADERS[k]; });

$done({ headers });
