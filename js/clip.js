// 게임 화면 영상. 소리 없이 보일 때만 돌고, 벗어나면 멈춘다. 보이기 전에는 받지 않는다(preload="none").
// 움직임 줄이기나 데이터 절약을 켠 사람에게는 누르기 전까지 받지도 돌리지도 않는다.
// 스크립트가 없으면 HTML에 적힌 controls가 그대로 남아, 브라우저의 재생 버튼으로 볼 수 있다.
(() => {
  const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData === true;

  for (const clip of document.querySelectorAll(".clip")) {
    const video = clip.querySelector("video");
    const playButton = clip.querySelector(".clip-play");
    const soundButton = clip.querySelector(".clip-sound");
    let wants = !isCalm;

    const show = () => {
      playButton.textContent = video.paused ? "재생하기" : "멈추기";
      soundButton.textContent = video.muted ? "소리 켜기" : "소리 끄기";
    };
    const start = () => video.play().catch(show);

    video.controls = false;
    video.muted = true;
    clip.querySelector(".clip-buttons").hidden = false;
    for (const change of ["play", "pause", "volumechange"]) video.addEventListener(change, show);
    playButton.addEventListener("click", () => {
      wants = video.paused;
      if (wants) start();
      else video.pause();
    });
    soundButton.addEventListener("click", () => {
      video.muted = !video.muted;
      // 멈춰 있는데 소리를 켜면 보고 싶다는 뜻이다.
      if (!video.muted && video.paused) {
        wants = true;
        start();
      }
    });
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else if (wants) start();
    }, { threshold: 0.4 }).observe(video);
    show();
  }
})();
