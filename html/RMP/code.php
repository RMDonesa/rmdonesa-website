<?php
$code = isset($_GET['username']) ? htmlspecialchars($_GET['username']) : '';
$login_url = "http://10.0.0.1/login?username=" . $code;
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RM Wi-Fi Access</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
</head>
<body class="bg-gray-900 text-gray-200 font-sans min-h-screen flex items-center justify-center p-4 sm:p-8">

    <div class="bg-gray-800 border border-gray-700 rounded-3xl p-6 sm:p-10 max-w-lg w-full shadow-2xl">
        
        <div class="text-center mb-10">
            <h1 class="text-4xl font-bold text-teal-400 mb-3">RM WIFI Access</h1>
            <p class="text-gray-300 text-base sm:text-lg">Follow the steps below to connect to the internet.</p>
        </div>

        <?php if (empty($code)): ?>
            <div class="bg-red-900/50 border border-red-500 text-red-400 p-6 rounded-xl text-center font-bold text-lg">
                Invalid or missing access code.
            </div>
        <?php else: ?>

            <div class="space-y-10">
                <!-- Step 1 -->
                <div class="flex items-start gap-5">
                    <div class="flex-shrink-0 w-10 h-10 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-xl shadow-lg mt-1">1</div>
                    <div class="w-full">
                        <p class="font-bold text-white text-xl mb-2">Connect to Wi-Fi</p>
                        <p class="text-gray-300 text-base leading-relaxed mb-4">Open your phone's Wi-Fi settings and select this exact network name:</p>
                        <div class="bg-gray-900 border-2 border-teal-500/60 py-4 px-4 rounded-xl text-center shadow-[0_0_15px_rgba(20,184,166,0.2)]">
                            <span class="font-mono text-3xl sm:text-4xl font-black text-teal-400 tracking-[0.15em] drop-shadow-md select-all">
                                RM WIFI
                            </span>
                        </div>
                    </div>
                </div>

                <!-- Step 2 -->
                <div class="flex items-start gap-5">
                    <div class="flex-shrink-0 w-10 h-10 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-xl shadow-lg mt-1">2</div>
                    <div class="w-full">
                        <p class="font-bold text-white text-xl mb-2">Authenticate</p>
                        <p class="text-gray-300 text-base leading-relaxed mb-5">Once you are connected to "RM WIFI", tap the large button below to log in automatically.</p>
                        <a href="<?php echo $login_url; ?>" class="block w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-5 text-center rounded-xl shadow-[0_0_15px_rgba(20,184,166,0.3)] active:scale-95 transition-all text-xl sm:text-2xl flex justify-center items-center gap-3">
                            <span>🚀</span> Connect to Internet
                        </a>
                    </div>
                </div>

                <!-- Step 3 (Fallback) -->
                <div class="flex items-start gap-5 border-t-2 border-gray-700 pt-8 mt-4">
                    <div class="flex-shrink-0 w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-gray-400 font-bold text-xl shadow-lg mt-1">3</div>
                    <div class="w-full">
                        <p class="font-bold text-gray-200 text-xl mb-2">Having trouble?</p>
                        <p class="text-gray-400 text-base leading-relaxed mb-6">If the big button above doesn't work, tap the IP address below. Then, type in your orange access code.</p>
                        
                        <div class="flex flex-col gap-4 mb-8">
                            <a href="http://10.0.0.1" class="block bg-gray-900 border-2 border-blue-500/60 hover:bg-gray-700 text-blue-400 text-center font-mono text-2xl sm:text-3xl font-bold py-4 rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.2)] transition-all active:scale-95 flex justify-center items-center gap-3">
                                <span>🌐</span> 10.0.0.1
                            </a>
                            
                            <div class="bg-gray-900 border-2 border-orange-500/60 text-orange-400 text-center font-mono text-4xl sm:text-5xl font-black py-5 rounded-xl shadow-[0_0_20px_rgba(249,115,22,0.2)] tracking-[0.15em] select-all">
                                <?php echo $code; ?>
                            </div>
                        </div>
                        
                        <div class="bg-gray-900 p-6 rounded-xl border border-gray-700 flex flex-col items-center shadow-inner">
                            <p class="text-xs sm:text-sm text-gray-500 uppercase tracking-widest mb-4 font-bold">Or Scan QR Code</p>
                            <div id="php-qrcode" class="bg-white p-3 rounded-lg shadow-md"></div>
                        </div>
                    </div>
                </div>
            </div>

            <script>
                // Generate QR code pointing directly to the login URL
                new QRCode(document.getElementById("php-qrcode"), {
                    text: "<?php echo $login_url; ?>",
                    width: 180,
                    height: 180,
                    colorDark : "#000000",
                    colorLight : "#ffffff",
                    correctLevel : QRCode.CorrectLevel.L
                });
            </script>

        <?php endif; ?>

    </div>

</body>
</html>