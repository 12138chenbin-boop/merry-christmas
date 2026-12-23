// 星星在原片里的像素坐标，横的 1400x730，竖的 1080x2400
var W, H, SX, SY;

var video = document.getElementById('scene'),
    curtain = document.getElementById('curtain'),
    openBtn = document.getElementById('openBtn'),
    fallback = document.getElementById('fallback'),
    playHint = document.getElementById('playHint'),
    finale = document.getElementById('finale'),
    starBtn = document.getElementById('starBtn'),
    tools = document.getElementById('tools'),
    soundBtn = document.getElementById('soundBtn'),
    replayBtn = document.getElementById('replayBtn');

var modal = document.getElementById('wishModal');
var codePane = document.getElementById('codePane');
var wishBox = document.getElementById('wishBox');
var codeForm = document.getElementById('codeForm');
var codeInput = document.getElementById('codeInput');
var codeHint = document.getElementById('codeHint');

var PASS = '920702';
var FORM_URL = 'https://formspree.io/f/xaeevowa';

// 竖屏单独剪了一条，两条片子里星星的位置不一样
if (innerHeight > innerWidth) {
  W = 1080; H = 2400; SX = 546; SY = 976;
  video.src = 'scene-tall.mp4';
  video.poster = 'start-tall.jpg';
  fallback.href = 'scene-tall.mp4';
} else {
  W = 1400; H = 730; SX = 707; SY = 70;
  video.src = 'scene.mp4';
  video.poster = 'start.jpg';
  fallback.href = 'scene.mp4';
}

// cover 会被裁掉一截，得先按撑满后的比例换算再放星星
function placeStar() {
  var s = Math.max(innerWidth / W, innerHeight / H);
  starBtn.style.left = (innerWidth - W * s) / 2 + SX * s + 'px';
  starBtn.style.top = (innerHeight - H * s) / 2 + SY * s + 'px';
}

placeStar();
window.addEventListener('resize', placeStar);
window.addEventListener('orientationchange', placeStar);

// 想加个全屏，微信里进不去，先放着
function tryFullscreen() {
  var el = document.documentElement;
  if (el.requestFullscreen) el.requestFullscreen();
}

function playVideo() {
  playHint.hidden = true;
  // video.muted = true;   静音才给自动播，可那样就没声了
  var p = video.play();
  if (p) {
    p.catch(function () {
      playHint.hidden = false;
    });
  }
}

video.addEventListener('click', function () {
  if (video.paused) playVideo();
});

video.addEventListener('ended', function () {
  finale.classList.add('show');
});

video.addEventListener('error', function () {
  fallback.hidden = false;
});

openBtn.addEventListener('click', function () {
  curtain.classList.add('gone');
  tools.classList.add('show');
  video.currentTime = 0;
  playVideo();
});

soundBtn.addEventListener('click', function () {
  video.muted = !video.muted;
  soundBtn.textContent = video.muted ? '开声音' : '关声音';
});

replayBtn.addEventListener('click', function () {
  finale.classList.remove('show');
  hideWish();
  video.currentTime = 0;
  playVideo();
});

// 弹窗这块是后加的
var sendForm = document.getElementById('sendForm');
var msgBox = document.getElementById('msgBox');
var sendHint = document.getElementById('sendHint');
var sendBtn = document.getElementById('sendBtn');
var closeBtn = document.getElementById('closeBtn');

var showWish = () => {
	modal.hidden = false;
	codePane.hidden = false;
	wishBox.hidden = true;
	codeHint.textContent = '';
	codeInput.value = '';
	codeInput.focus();
}

function hideWish() { modal.hidden = true }

starBtn.addEventListener('click', showWish);
closeBtn.addEventListener('click', hideWish);

modal.addEventListener('click', (e) => {
	if (e.target === modal) hideWish();
});

codeInput.addEventListener('input', function () {
	codeInput.value = codeInput.value.replace(/[^0-9]/g, '');
	codeHint.textContent = '';
});

codeForm.addEventListener('submit', function (e) {
	e.preventDefault();
	if (codeInput.value !== PASS) {
		codeHint.textContent = '密码不对，再想想';
		codeInput.value = '';
		codeInput.focus();
		return;
	}
	codePane.hidden = true;
	wishBox.hidden = false;
	msgBox.focus();
});

// 22号 接的 formspree，能收到就行
sendForm.onsubmit = async function (e) {
	e.preventDefault();
	var t = msgBox.value.trim();
	if (!t) { sendHint.textContent = '还没写呢'; return }

	sendBtn.disabled = true;
	sendHint.classList.remove('ok');
	sendHint.textContent = '正在寄出…';
	try {
		const res = await fetch(FORM_URL, {
			method: 'POST',
			headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
			body: JSON.stringify({message: t, _subject: '圣诞网页上的一个愿望'})
		});
		if (!res.ok) throw res.status;
		msgBox.value = '';
		sendHint.textContent = '收到了，愿望已经寄出去 ♡';
		sendHint.classList.add('ok');
	} catch (err) {
		console.log(err);
		sendHint.textContent = '没发出去，网络好像不太行，再点一次试试';
	}
	sendBtn.disabled = false;
};