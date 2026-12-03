// USE NOTEPAD++ FOR BETTER EDITOR https://github.com/notepad-plus-plus/notepad-plus-plus/releases/download/v8.6.4/npp.8.6.4.Installer.x64.exe
// Portal settings ////////////////////////////////////////////////////////
var portal_key = '79f6ad7a-8ec9-4549-b94d-698f6fb1eee6';
var hotspot_name = 'RM Pisowifi';
var login_option = 0; // 0 for voucher only, 1 for voucher with password (for mikhmon users)
var currency_symbol = 'P';
var mac_as_voucher = false;
var hide_voucher_details = false;
var noPausePrefix = ['TR', 'PR', 'MR', 'CR', 'T-', 'RD']; // No pause voucher that started with this prefix
var noExtendPrefix = ['TR', 'PR', 'MR', 'CR', 'T-', 'RD']; // No extend voucher that started with this prefix
var portal_adminpage_username = 'admin';
var portal_adminpage_password = 'admin';

// Loyal points system settings ///////////////////////////////////////////
var loyal_points_Database = 'reymauriceDonesa_db'; //public database, if you want your own database. pm me
var points_per_piso = 1; // 1 peso = 0.2pts
var remote_api_ip = 'app.vexifi.com:3333'; // port:8728 same as juanfi manager remote ip. purchase to vexifi, hostddns, remotewinbox