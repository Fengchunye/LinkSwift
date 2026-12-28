// 回归测试：123 云盘各灰度/设备子域都应命中主程序，仿冒域名不得命中。
// 运行：node --test tests/123pan-host.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("../（改）网盘直链下载助手.user.js", import.meta.url), "utf8");
const declared = source.match(/hostPattern:\s*(\/(?:\\.|[^/\n])+\/[a-z]*)/);
assert.ok(declared, "未在脚本中找到 $123pan.hostPattern");
const hostPattern = new Function(`return ${declared[1]};`)();

test("主程序通过 hostPattern 识别 123 云盘", () => {
	assert.match(source, /config\.\$123pan\.hostPattern\.test\(location\.hostname\)/);
});

test("官方域名及灰度子域均命中", () => {
	for (const host of [
		"123pan.cn",
		"www.123pan.cn",
		"www.123pan.com",
		"login.123pan.cn",
		"yun.123pan.com",
		"user.123pan.cn",
		// 2026-10 反馈截图中的分享页（问题 #536）
		"1815980630.share.123pan.cn",
		// 移动端分享页会跳转到 mshare 子域
		"1815980630.mshare.123pan.cn",
		// 未来的新灰度子域无需再改正则
		"share-v2.123pan.cn",
		"preview.share.123pan.com",
		// 轮换域名
		"www.123684.com",
		"www.123865.com",
		"www.123912.com",
		"www.123952.com",
	]) {
		assert.equal(hostPattern.test(host), true, host);
	}
});

test("仿冒或无关域名不命中", () => {
	for (const host of [
		"evil123pan.com",
		"123pan.com.evil.com",
		"123pan.company",
		"fake-share.123pan.cn.evil.example",
		"www.123pan.cc",
		"not123684.com",
		"example.com",
		"",
	]) {
		assert.equal(hostPattern.test(host), false, host);
	}
});
