
let songs;
let currFolder;
let folder;

let currentsong = new Audio();
function formatTime(timeInSeconds) {
  // Ignore milliseconds by converting to integer (floors any decimal)
  const seconds = Math.floor(timeInSeconds);

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedSeconds = String(remainingSeconds).padStart(2, "0");

  return `${formattedMinutes}:${formattedSeconds}`;
}

async function getsongs(folder) {
  currFolder = folder;
  let a = await fetch(`http://127.0.0.1:5500/${folder}/`);
  let response = await a.text();

  let div = document.createElement("div");
  div.innerHTML = response;
  let as = div.getElementsByTagName("a");
  songs = [];
  for (let index = 0; index < as.length; index++) {
    const element = as[index];
    if (element.href.endsWith(".mp3")) {
      songs.push(element.href.split(`/${folder}/`)[1]);
    }
  }
  let songUl = document
    .querySelector(".songlist")
    .getElementsByTagName("ul")[0];
  songUl.innerHTML = " ";
  for (const song of songs) {
    songUl.innerHTML =
      songUl.innerHTML +
      `<li><img class="inv" src="music.svg" alt="">
    <div class="info">
     <div class="songname"> ${song.replaceAll("%20", "")} </div>
     <div class="songartist"> Auto tune </div>
     
    </div>
     <img class="inv" src="play.svg" alt=""> 
  
    </li>
    `;
  }

  Array.from(
    document.querySelector(".songlist").getElementsByTagName("li")
  ).forEach((e) => {
    e.addEventListener("click", (element) => {
      playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim());
    });
  });
}

const playMusic = (track) => {
  // let audio = new Audio( "/songs/" + track)
  currentsong.src = `/${currFolder}/` + track;
  currentsong.play();
  document.querySelector(".songinfo").innerHTML = track;
  document.querySelector(".songtime").innerHTML = "00:00/00:00";

  Array.from(
    document.querySelector(".songlist").getElementsByTagName("li")
  ).forEach((e) => {
    e.addEventListener("click", (element) => {
      playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim());
    });
  });
  
};
async function displayalbums() {
  let a = await fetch("http://127.0.0.1:5500/songs/");
  let response = await a.text();

  let div = document.createElement("div");
  div.innerHTML = response;
  let anchors = div.getElementsByTagName("a");
  let cardcontainer = document.querySelector(".cardcontainer");
  let array = Array.from(anchors);
  for (let index = 0; index < array.length; index++) {
    const e = array[index];

    if (e.href.includes("/songs/")) {
      let folder = e.href.split("/").slice(-2)[1];
      // console.log(e.href.split("/").slice(-2)[1])

      let a = await fetch(`http://127.0.0.1:5500/songs/${folder}/info.json`);
      let response = await a.json();
      console.log(response);
      cardcontainer.innerHTML =
        cardcontainer.innerHTML +
        `
                     <div data-folder="${folder}"  class="card">
                    <img src="/songs/${folder}/cover.jpeg" alt="Hits">
                    <svg class="svg1" width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="48" fill="#1DB954" stroke="#1DB954" stroke-width="4"/>
  <polygon points="40,30 75,50 40,70" fill="white"/>
</svg>
                    <h3>${response.title}</h3>
                    <p>${response.description}</p>

                </div> `;
    }
  }
  Array.from(document.getElementsByClassName("card")).forEach((e) => {
    e.addEventListener("click", async (item) => {
      songs = await getsongs(`songs/${item.currentTarget.dataset.folder}`);
     playMusic(songs[0])
    });
    


  });
}

async function main() {
  await getsongs("songs/ncs");
  console.log(songs);

  play.addEventListener("click", () => {
    if (currentsong.paused) {
      currentsong.play();
      play.src = "pause.svg";
    } else {
      currentsong.pause();
      play.src = "play.svg";
    }
  });

  currentsong.addEventListener("timeupdate", () => {
    console.log(currentsong.currentTime, currentsong.duration);
    document.querySelector(".songtime").innerHTML = `${formatTime(
      currentsong.currentTime
    )}/${formatTime(currentsong.duration)}`;
    document.querySelector(".circle").style.left =
      (currentsong.currentTime / currentsong.duration) * 100 + "%";
  });

  document.querySelector(".seekbar").addEventListener("click", (e) => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = percent + "%";
    currentsong.currentTime = (currentsong.duration * percent) / 100;
  });

  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });

  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-120%";
  });

  ps.addEventListener("click", () => {
    console.log("ps clicked");
    console.log(currentsong);
    let index = songs.indexOf(currentsong.src.split("/").slice(-1)[0]);
    if (index - 1 >= 0) {
      playMusic(songs[index - 1]);
    }
  });

  next.addEventListener("click", () => {
    currentsong.pause();
    let index = songs.indexOf(currentsong.src.split("/").slice(-1)[0]);
    if (index + 1 < songs.length) {
      playMusic(songs[index + 1]);
    }
  });

  document
    .querySelector(".range")
    .getElementsByTagName("input")[0]
    .addEventListener("change", (e) => {
      console.log(e, e.target, e.target.value);
      currentsong.volume = parseInt(e.target.value) / 100;
    });

document.querySelector(".volume>img").addEventListener("click", (e) => {
  console.log(e.target.src)
    if (e.target.src=="http://127.0.0.1:5500/spotify/volume.svg") {
    e.target.src = "http://127.0.0.1:5500/spotify/mute.svg";
       currentsong.volume = 0;
         document
    .querySelector(".range")
    .getElementsByTagName("input")[0].value = "0"
    }
    else{
      e.target.src="http://127.0.0.1:5500/spotify/volume.svg"
      currentsong.volume = 0.1;
       document
    .querySelector(".range")
    .getElementsByTagName("input")[0].value = "10"

    }
  });

  displayalbums();
}
main();
