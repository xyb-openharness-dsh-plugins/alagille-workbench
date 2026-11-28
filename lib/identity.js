/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（阿拉杰里综合征 · 小杰宝 AlagillePal · R3 #05）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（alagille-main）。
 * `API_PREFIX` 必须为包名 slug（alagille-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'alagille-main'
export const PACKAGE_NAME = '@xyb-community/alagille-workbench'
export const API_PREFIX = 'alagille'
export const HOME_DIR = 'alagille'
export const DB_FILE = 'alagille_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7865
