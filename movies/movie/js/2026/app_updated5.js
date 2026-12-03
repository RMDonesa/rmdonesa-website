function randomIntFromInterval(_0x54d06c, _0x34c3e5) {
  return Math.floor(Math.random() * (_0x34c3e5 - _0x54d06c + 0x1) + _0x54d06c);
}
const rndInt = Math.floor(Math.random() * 5 + 0x1);
const rndInt2 = Math.floor(Math.random() * 10 + 0x1);
const rndInt3 = Math.floor(Math.random() * 50 + 0x1);
const modalDiv = document.body;
const SearchList = document.getElementById("movies-search");
const OnCinemas = document.getElementById("movies-cinemas");
const TrendingNow = document.getElementById('movies-trending');
const SimilarSuggestion = document.getElementById('movies-suggest');
const Recommedation = document.getElementById('movies-recommend');
const TopRatedMovie = document.getElementById("movies-toprated");
const PopularMovie = document.getElementById("movies-popular");
const MyMovieList = document.getElementById("movies-list");
const SeriesListDiv = document.getElementById("series-picks");
const BEARER_TOKEN = "Bearer "+window.TMDB_TOKEN;


var OnMyList = false;

window.onload = () => {
  SearchList.style.display = "none";
  document.getElementsByClassName('title')[0].style.display = 'none';
  const container = document.getElementsByClassName("container")[0];
  const headerDiv = document.createElement("div");
  headerDiv.innerHTML = `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; box-sizing: border-box;">

      <!-- Row 1: Anime and TV Buttons -->
      <div style="display: flex; justify-content: center; width: 100%; max-width: 400px; margin-bottom: 10px;">
        <button 
            onclick="window.location.href = 'anime.html' + window.location.search;" 
            style="flex: 1; margin-right: 5px; padding: 10px; background-color: #d3d3d3; color: #333; border: none; border-radius: 5px; cursor: pointer; text-align: center;">
            Anime
        </button>
        <button 
            onclick="window.location.href = 'main' + window.location.search;" 
            style="flex: 1; padding: 10px; background-color: #d3d3d3; color: #333; border: none; border-radius: 5px; cursor: pointer; text-align: center;">
            TV
        </button>
      </div>

      <!-- Row 2: Search Bar -->
      <div id="searchDiv" style="display: flex; justify-content: center; width: 100%; max-width: 400px;">
        <input id="search" type="text" name="search" placeholder="Search title or keyword" 
          style="padding: 8px 5px; background-color: #333; color: #fff; border: 1px solid #444; border-radius: 10px; width: 100%; font-size: 16px;">
      </div>

      <!-- Row 3: Search and Clear Buttons -->
      <div style="display: flex; justify-content: center; width: 100%; max-width: 400px; margin-top: 5px;">
        <button type="button" onclick="GetSearch();" 
          style="background-color: #607d8b; border: none; padding: 8px 12px; color: #fff; border-radius: 5px; cursor: pointer; width: 100px; margin-right: 5px; text-align: center; display: inline-block;">
          Search
        </button>
        <button id="clearListBtn" onclick="clearCache()" 
          style="background-color: #f75f5e; border: none; padding: 8px 12px; color: #fff; border-radius: 5px; cursor: pointer; width: 100px; text-align: center;">
          Clear
        </button>
      </div>
    </div>
  `;

  headerDiv.id = "header";
  headerDiv.style = "display: block; visibility: visible";
  container.prepend(headerDiv);

  // Add event listener for Enter key
  document.getElementById("search").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
      GetSearch();  // Trigger search when Enter is pressed
    }
  });
  document.getElementById("search").addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
      document.getElementById("search").value = "";  // Clear the search bar content
    }
  });

  // Fetch functions
  startSnow();
  GetNowPlaying();
  GetTrending();
  GetSimilar();
  GetRecommendations();
  GetTopRated();
  GetPopular();
 // FetchTVSeriesList("PH", 30, "top_rated");// popular: "popular","top_rated","on_the_air","airing_today","latest"
//FetchTrendingTVSeries();
FetchPopularTVSeries();
  process("my_storage");
};


// Function to clear the list (or cached data)
function clearCache() {
  // Clear Cache Storage
  if ('caches' in window) {
    caches.keys().then(function (cacheNames) {
      cacheNames.forEach(function (cacheName) {
        caches.delete(cacheName);
      });
    }).catch(function (error) {
      console.error('Failed to clear CacheStorage:', error);
    });
  }

  // Clear Local Storage
  if (localStorage) {
    localStorage.clear();
  } else {
    console.error('localStorage is not supported in this browser.');
  }

  // Clear Session Storage
  if (sessionStorage) {
    sessionStorage.clear();
    sessionStorage.setItem('cacheCleared', 'true');
  } else {
    console.error('sessionStorage is not supported in this browser.');
  }

  // Clear IndexedDB
  if ('indexedDB' in window) {
    indexedDB.databases().then((dbs) => {
      dbs.forEach((db) => {
        indexedDB.deleteDatabase(db.name);
      });
    }).catch((error) => {
      console.error('Failed to clear IndexedDB:', error);
    });
  }

  // Clear Cookies
  document.cookie.split(";").forEach((cookie) => {
    const [name] = cookie.split("=");
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  });

  // Reload the page
  location.reload();
}


async function GetNowPlaying() {
  const requestConfig = {
    'method': "GET",
    'headers': {
      'accept': "application/json",
      'Authorization': BEARER_TOKEN
    }
  };
  const response = await fetch("https://api.themoviedb.org/3/movie/now_playing?language=en-US&page=" + rndInt + '', requestConfig);
  const data = await response.json();
  return data || [];
}

GetNowPlaying().then(responseData => {
  if (responseData.results && responseData.results.length > 0) {
    NowPlaying(responseData.results);
  }
})["catch"](error => console.error("Error:", error));

function NowPlaying(movies) {
  movies.forEach(movie => {
    RenderNowPlaying(movie.title, movie.id, movie.poster_path, movie.overview, movie.release_date, movie.vote_average);
  });
}

function RenderNowPlaying(title, id, posterPath, overview, releaseDate, voteAverage) {
  const movieElement = document.createElement("div");
  const movieImage = document.createElement("img");
  movieElement.className = "movie-wrap";
  movieImage.src = "http://image.tmdb.org/t/p/w500/" + posterPath;
  movieImage.title = title;
  movieImage.className = "movie-cover";
  
  const voteElement = document.createElement("div");
  voteElement.className = 'movie-vote';
  voteElement.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"11\" height=\"11\" fill=\"currentColor\" class=\"bi bi-star\" viewBox=\"0 0 16 16\"><path d=\"M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z\"/></svg><span>&nbsp;" + parseInt(voteAverage) + "/10</span>";
  
  movieElement.appendChild(voteElement);
  movieElement.appendChild(movieImage);
  OnCinemas.appendChild(movieElement);
  
  movieElement.addEventListener("click", () => {
    OnMyList = false;
    ShowModal(title, id, posterPath, overview, releaseDate);
  });
}

async function GetTrending() {
  const requestOptions = {
    method: "GET",
    headers: {
      accept: "application/json",
      Authorization: BEARER_TOKEN
    }
  };

  const response = await fetch("https://api.themoviedb.org/3/trending/movie/week?language=en-US&region=ph&include_adult=false", requestOptions);
  const trendingData = await response.json();
  return trendingData || [];
}

GetTrending().then(trendingMovies => {
  if (trendingMovies.results && trendingMovies.results.length > 0) {
    DisplayTrendingMovies(trendingMovies.results);
  }
}).catch(error => console.error("Error:", error));

function DisplayTrendingMovies(movies) {
  movies.forEach(movie => {
    RenderTrendingMovie(
      movie.title,
      movie.id,
      movie.poster_path,
      movie.overview,
      movie.release_date,
      movie.vote_average
    );
  });
}

function RenderTrendingMovie(title, id, posterPath, overview, releaseDate, voteAverage) {
  const movieContainer = document.createElement("div");
  const posterImage = document.createElement("img");

  movieContainer.className = "movie-wrap";
  posterImage.src = "http://image.tmdb.org/t/p/w500/" + posterPath;
  posterImage.title = title;
  posterImage.className = "movie-cover";

  const voteContainer = document.createElement("div");
  voteContainer.className = "movie-vote";
  voteContainer.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" fill="currentColor" class="bi bi-star" viewBox="0 0 16 16">
      <path d="M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z"/>
    </svg>
    <span>&nbsp;${parseInt(voteAverage)}/10</span>
  `;

  movieContainer.appendChild(voteContainer);
  movieContainer.appendChild(posterImage);
  TrendingNow.appendChild(movieContainer);

  movieContainer.addEventListener("click", () => {
    OnMyList = false;
    ShowModal(title, id, posterPath, overview, releaseDate);
  });
}

async function GetSimilar() {
  document.getElementById("last_title").innerText = localStorage != null ? localStorage.getItem("movie_title") : getCookie("movie_title");
  var movieId = localStorage != null ? localStorage.getItem("movie_id") : getCookie("movie_id");
  const fetchOptions = {
    'method': 'GET',
    'headers': {
      'accept': "application/json",
      'Authorization': BEARER_TOKEN
    }
  };
  const response = await fetch("https://api.themoviedb.org/3/movie/" + movieId + "/similar?language=en-US&page=" + rndInt3 + '', fetchOptions);
  const similarMoviesData = await response.json();
  return similarMoviesData || [];
}

GetSimilar().then(similarMovies => {
  if (similarMovies.results && similarMovies.results.length > 0) {
    displaySimilarMovies(similarMovies.results);
  } else {
    document.getElementsByClassName("title")[5].style.display = "none";  // Hides the "Similars to..." title
document.getElementById('movies-suggest').style.display = "none";    // Hides the associated content

  }
}).catch(error => console.error('Error:', error));

function displaySimilarMovies(movieList) {
  movieList.forEach(movie => {
    renderSimilarMovie(
      movie.title,
      movie.id,
      movie.poster_path,
      movie.overview,
      movie.release_date,
      movie.vote_average
    );
  });
}

function renderSimilarMovie(title, id, posterPath, overview, releaseDate, voteAverage) {
  const movieWrap = document.createElement("div");
  const movieCover = document.createElement("img");

  movieWrap.className = 'movie-wrap';
  movieCover.src = "http://image.tmdb.org/t/p/w500/" + posterPath;
  movieCover.title = title;
  movieCover.className = 'movie-cover';

  const movieVote = document.createElement("div");
  movieVote.className = "movie-vote";
  movieVote.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" fill="currentColor" class="bi bi-star" viewBox="0 0 16 16">
      <path d="M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z"/>
    </svg>
    <span>&nbsp;${parseInt(voteAverage)}/10</span>`;

  movieWrap.appendChild(movieVote);
  movieWrap.appendChild(movieCover);
  SimilarSuggestion.appendChild(movieWrap);

  movieWrap.addEventListener("click", () => {
    OnMyList = false;
    ShowModal(title, id, posterPath, overview, releaseDate);
  });
}

async function GetRecommendations() {
  var movieId = localStorage != null ? localStorage.getItem("movie_id") : getCookie("movie_id");
  const fetchOptions = {
    'method': 'GET',
    'headers': {
      'accept': "application/json",
      'Authorization': BEARER_TOKEN
    }
  };
  const response = await fetch("https://api.themoviedb.org/3/movie/" + movieId + "/recommendations?language=en-US&page=1", fetchOptions);
  const recommendationsData = await response.json();
  return recommendationsData || [];
}

GetRecommendations().then(recommendations => {
  if (recommendations.results && recommendations.results.length > 0) {
    Recommend(recommendations.results);
  } else {
    document.getElementsByClassName("title")[6].style.display = "none";
    document.getElementById('movies-recommend').style.display = "none";
  }
}).catch(error => console.error("Error:", error));

function Recommend(movieList) {
  movieList.forEach(movie => {
    RenderRecommend(movie.title, movie.id, movie.poster_path, movie.overview, movie.release_date, movie.vote_average);
  });
}

function RenderRecommend(title, id, posterPath, overview, releaseDate, voteAverage) {
  const movieWrap = document.createElement("div");
  const movieCover = document.createElement("img");

  movieWrap.className = 'movie-wrap';
  movieCover.src = "http://image.tmdb.org/t/p/w500/" + posterPath;
  movieCover.title = title;
  movieCover.className = 'movie-cover';

  const movieVote = document.createElement("div");
  movieVote.className = "movie-vote";
  movieVote.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" fill="currentColor" class="bi bi-star" viewBox="0 0 16 16">
      <path d="M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z"/>
    </svg>
    <span>&nbsp;${parseInt(voteAverage)}/10</span>`;

  movieWrap.appendChild(movieVote);
  movieWrap.appendChild(movieCover);
  Recommedation.appendChild(movieWrap);

  movieWrap.addEventListener("click", () => {
    OnMyList = false;
    ShowModal(title, id, posterPath, overview, releaseDate);
  });
}

async function GetTopRated() {
  const fetchOptions = {
    'method': "GET",
    'headers': {
      'accept': "application/json",
      'Authorization': BEARER_TOKEN
    }
  };
  const response = await fetch("https://api.themoviedb.org/3/movie/top_rated?language=en-US&page=" + rndInt + "&region=ph", fetchOptions);
  const topRatedData = await response.json();
  return topRatedData || [];
}

GetTopRated().then(topRated => {
  if (topRated.results && topRated.results.length > 0) {
    TopRated(topRated.results);
  }
}).catch(error => console.error("Error:", error));

function TopRated(movieList) {
  movieList.forEach(movie => {
    RenderTopRatedNow(movie.title, movie.id, movie.poster_path, movie.overview, movie.release_date, movie.vote_average);
  });
}

function RenderTopRatedNow(title, id, posterPath, overview, releaseDate, voteAverage) {
  const movieWrap = document.createElement("div");
  const movieCover = document.createElement("img");

  movieWrap.className = 'movie-wrap';
  movieCover.src = "http://image.tmdb.org/t/p/w500/" + posterPath;
  movieCover.title = title;
  movieCover.className = 'movie-cover';

  const movieVote = document.createElement("div");
  movieVote.className = "movie-vote";
  movieVote.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" fill="currentColor" class="bi bi-star" viewBox="0 0 16 16">
      <path d="M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z"/>
    </svg>
    <span>&nbsp;${parseInt(voteAverage)}/10</span>`;

  movieWrap.appendChild(movieVote);
  movieWrap.appendChild(movieCover);
  TopRatedMovie.appendChild(movieWrap);

  movieWrap.addEventListener("click", () => {
    OnMyList = false;
    ShowModal(title, id, posterPath, overview, releaseDate);
  });
}





async function GetPopular() {
  const fetchOptions = {
    'method': "GET",
    'headers': {
      'accept': "application/json",
      'Authorization': BEARER_TOKEN
    }
  };
  const response = await fetch("https://api.themoviedb.org/3/movie/popular?language=en-US&page=" + rndInt2 + "&region=ph", fetchOptions);
  const popularData = await response.json();
  return popularData || [];
}

GetPopular().then(popular => {
  if (popular.results && popular.results.length > 0) {
    Popular(popular.results);
  }
}).catch(error => console.error("Error:", error));

function Popular(movieList) {
  movieList.forEach(movie => {
    RenderPopularNow(movie.title, movie.id, movie.poster_path, movie.overview, movie.release_date, movie.vote_average);
  });
}

function RenderPopularNow(title, id, posterPath, overview, releaseDate, voteAverage) {
  const movieWrap = document.createElement('div');
  const movieCover = document.createElement("img");

  movieWrap.className = "movie-wrap";
  movieCover.src = "http://image.tmdb.org/t/p/w500/" + posterPath;
  movieCover.title = title;
  movieCover.className = 'movie-cover';

  const movieVote = document.createElement("div");
  movieVote.className = "movie-vote";
  movieVote.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" fill="currentColor" class="bi bi-star" viewBox="0 0 16 16">
      <path d="M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z"/>
    </svg>
    <span>&nbsp;${parseInt(voteAverage)}/10</span>`;

  movieWrap.appendChild(movieVote);
  movieWrap.appendChild(movieCover);
  PopularMovie.appendChild(movieWrap);

  movieWrap.addEventListener("click", () => {
    OnMyList = false;
    ShowModal(title, id, posterPath, overview, releaseDate);
  });
}


function lsset(_0x1323dd, _0xf8945b) {
  RenderMyList(_0xf8945b.split('#')[0x0], _0xf8945b.split('#')[0x1], _0xf8945b.split('#')[0x2], _0xf8945b.split('#')[0x3], _0xf8945b.split('#')[0x4]);
}
function RenderMyList(_0x1b4cd1, _0xaad75a, _0x29969f, _0x6d85ab, _0x56e6d2) {
  const _0x19ce4a = document.createElement("div");
  const _0x5602ef = document.createElement("img");
  _0x19ce4a.className = "movie-wrap";
  _0x5602ef.src = "http://image.tmdb.org/t/p/w500/" + _0x29969f;
  _0x5602ef.title = _0x1b4cd1;
  _0x5602ef.className = 'movie-cover';
  _0x19ce4a.appendChild(_0x5602ef);
  MyMovieList.appendChild(_0x19ce4a);
  _0x19ce4a.addEventListener("click", () => {
    OnMyList = true;
    ShowModal(_0x1b4cd1, _0xaad75a, _0x29969f, _0x6d85ab, _0x56e6d2);
  });
}

function FetchTVSeriesList(region, count, listType) {
  let totalResults = [];
  let currentPage = 1;

  // Map listType to the appropriate endpoint
  const endpoints = {
    popular: "popular",
    topRated: "top_rated",
    onAir: "on_the_air",
    airingToday: "airing_today",
    latest: "latest"
  };

  const endpoint = endpoints[listType] || "popular"; // Default to "popular" if invalid listType

  // Function to fetch a page and process the results
  function fetchPage(page) {
    const apiUrl = `https://api.themoviedb.org/3/tv/${endpoint}?language=en-US&region=${region}&page=${page}`;
    console.log(`Requesting data from: ${apiUrl}`); // Log the URL to check if region and endpoint are correct
    const xhr = new XMLHttpRequest();

    xhr.onload = function () {
      let response = JSON.parse(this.responseText);
      console.log(response); // Log the response to check if data is being returned

      let tvSeries = response.results;

      // Add the fetched series to the totalResults array
      totalResults = totalResults.concat(tvSeries);

      // If we have enough results, process them, otherwise, fetch the next page
      if (totalResults.length >= count || response.total_pages <= page) {
        // Only keep the number of results we need
        tvSeries.slice(0, count).forEach(series => {
          GetSeriesList(series.id);
        });
      } else {
        // Fetch the next page
        fetchPage(page + 1);
      }
    };

    xhr.open("GET", apiUrl, true);
    xhr.setRequestHeader("accept", "application/json");
    xhr.setRequestHeader("Authorization", BEARER_TOKEN);
    xhr.send();
  }

  // Start fetching from page 1
  fetchPage(currentPage);
}
function FetchTrendingTVSeries(region = "PH", count = 30, timeWindow = "week") {
  let totalResults = [];
  let currentPage = 1;

  // Define the time window, 'day' or 'week'
  const timeWindows = ["day", "week","month"];
  if (!timeWindows.includes(timeWindow)) timeWindow = "week"; // Default to 'day' if invalid timeWindow

  // Function to fetch a page and process the results
  function fetchPage(page) {
    const apiUrl = `https://api.themoviedb.org/3/trending/tv/${timeWindow}?language=en-US&region=${region}&page=${page}`;
    console.log(`Requesting trending TV series from: ${apiUrl}`); // Log the URL to check if region and time window are correct
    
    const xhr = new XMLHttpRequest();

    xhr.onload = function () {
      let response = JSON.parse(this.responseText);
      console.log(response); // Log the response to check if data is being returned

      let tvSeries = response.results;

      // Add the fetched series to the totalResults array
      totalResults = totalResults.concat(tvSeries);

      // If we have enough results, process them, otherwise, fetch the next page
      if (totalResults.length >= count || response.total_pages <= page) {
        // Only keep the number of results we need
        tvSeries.slice(0, count).forEach(series => {
          GetSeriesList(series.id);
        });
      } else {
        // Fetch the next page
        fetchPage(page + 1);
      }
    };

    xhr.open("GET", apiUrl, true);
    xhr.setRequestHeader("accept", "application/json");
    xhr.setRequestHeader("Authorization", BEARER_TOKEN);  // Replace with your actual token
    xhr.send();
  }

  // Start fetching from page 1
  fetchPage(currentPage);
}

function FetchPopularTVSeries(region = "PH", count = 20) {
  let totalResults = [];
  let currentPage = 0;

  // Function to fetch a page and process the results
  function fetchPage(page) {
   // const apiUrl = `https://api.themoviedb.org/3/tv/popular?language=en-US&region=${region}&page=${page}`;
const apiUrl = `https://api.themoviedb.org/3/tv/popular?language=en-US&page=${page}`;


    console.log(`Requesting popular TV series from: ${apiUrl}`); // Log the URL to check if region and page are correct
    
    const xhr = new XMLHttpRequest();

    xhr.onload = function () {
      let response = JSON.parse(this.responseText);
      console.log(response); // Log the response to check if data is being returned

      let tvSeries = response.results;

      // Add the fetched series to the totalResults array
      totalResults = totalResults.concat(tvSeries);

      // If we have enough results, process them, otherwise, fetch the next page
      if (totalResults.length >= count || response.total_pages <= page) {
        // Only keep the number of results we need
        tvSeries.slice(0, count).forEach(series => {
          GetSeriesList(series.id);
        });
      } else {
        // Fetch the next page
        fetchPage(page + 1);
      }
    };

    xhr.open("GET", apiUrl, true);
    xhr.setRequestHeader("accept", "application/json");
    xhr.setRequestHeader("Authorization", BEARER_TOKEN);  // Replace with your actual token
    xhr.send();
  }

  // Start fetching from page 1
  fetchPage(currentPage);
}



function GetSeriesList(seriesId) {
  const apiUrl = "https://api.themoviedb.org/3/tv/" + seriesId + "/images?include_image_language=en&language=en";
  const xhr = new XMLHttpRequest();
  
  xhr.onload = function () {
    let responseData = JSON.parse(this.responseText);
    let posterPath = responseData.posters[0].file_path;
    let seriesId = responseData.id;
    RenderSeriesList(seriesId, posterPath);
  };

  xhr.open("GET", apiUrl, true);
  xhr.setRequestHeader("accept", 'application/json');
  xhr.setRequestHeader("Authorization", BEARER_TOKEN);
  xhr.send();
}

function RenderSeriesList(seriesId, posterPath) {
  const imageElement = document.createElement("img");
  imageElement.src = "http://image.tmdb.org/t/p/w500" + posterPath;
  imageElement.alt = '#';
  imageElement.className = "movie-wrap";
  SeriesListDiv.appendChild(imageElement);

  imageElement.addEventListener("click", () => {
    const seriesUrl = "https://api.themoviedb.org/3/tv/" + seriesId + '?language=en-US';
    const xhr = new XMLHttpRequest();
    
    xhr.onload = function () {
      let seriesData = JSON.parse(this.responseText);
      ShowSeriesModal(
        seriesData.name, 
        seriesData.id, 
        posterPath, 
        seriesData.overview, 
        seriesData.first_air_date, 
        seriesData.seasons
      );
    };

    xhr.open("GET", seriesUrl, true);
    xhr.setRequestHeader('accept', "application/json");
    xhr.setRequestHeader("Authorization", BEARER_TOKEN);
    xhr.send();
  });
}


function GetSearch() {
  const query = document.getElementById("search").value.trim(); // Get the search query
  if (!query) {
    SearchList.innerHTML = "<p>Please enter a search term.</p>";
    return;
  }

  // Clear previous results
  SearchList.style.display = "block";
  document.getElementsByClassName('title')[0].style.display = "block";
  while (SearchList.firstChild) {
    SearchList.removeChild(SearchList.lastChild);
  }

  // API Call to TMDb Multi-Search Endpoint
  const xhr = new XMLHttpRequest();
  xhr.onload = function () {
    const response = JSON.parse(this.responseText);
    if (response.results && response.results.length > 0) {
      response.results.forEach(RenderSearchResult); // Render each result
    } else {
      SearchList.innerHTML = "<p>No results found.</p>";
    }
  };

  xhr.onerror = function () {
    SearchList.innerHTML = "<p>Error fetching data. Please try again later.</p>";
  };

  xhr.open('GET', `https://api.themoviedb.org/3/search/multi?query=${query}&include_adult=false&language=en-US&page=1`, true);
  xhr.setRequestHeader("accept", "application/json");
  xhr.setRequestHeader("Authorization", BEARER_TOKEN);
  xhr.send();
}

function RenderSearchResult(item) {
  const { media_type } = item;

  let title, id, posterPath, overview, releaseDateOrAirDate, rating, seasons = [];
  if (media_type === "movie") {
    title = item.title;
    id = item.id;
    posterPath = item.poster_path;
    overview = item.overview;
    releaseDateOrAirDate = item.release_date;
    rating = item.vote_average; // Movie rating
  } else if (media_type === "tv") {
    title = item.name;
    id = item.id;
    posterPath = item.poster_path;
    overview = item.overview;
    releaseDateOrAirDate = item.first_air_date;
  } else if (media_type === "person" && item.known_for.length > 0) {
    item.known_for.forEach(knownForItem => RenderSearchResult(knownForItem)); // Render known_for items
    return;
  } else {
    return; // Skip unsupported types
  }

  const resultDiv = document.createElement("div");
  resultDiv.className = "movie-wrap";

  const posterImg = document.createElement('img');
  posterImg.src = posterPath ? `http://image.tmdb.org/t/p/w500/${posterPath}` : 'default-poster-image.jpg';
  posterImg.title = title;
  posterImg.className = "movie-cover";

  resultDiv.appendChild(posterImg);

  if (media_type === "movie") {
    const ratingDiv = document.createElement("div");
    ratingDiv.className = "movie-vote";
    ratingDiv.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" fill="currentColor" class="bi bi-star" viewBox="0 0 16 16">
      <path d="M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z"/>
    </svg><span>&nbsp;${parseInt(rating)}/10</span>`;
    resultDiv.appendChild(ratingDiv);
  }

  resultDiv.addEventListener('click', () => {
    if (media_type === "movie") {
      ShowModal(title, id, posterPath, overview, releaseDateOrAirDate);
    } else if (media_type === "tv") {
      const detailsXhr = new XMLHttpRequest();
      detailsXhr.onload = function () {
        const tvShowDetails = JSON.parse(this.responseText);
        seasons = tvShowDetails.seasons || [];
        ShowSeriesModal(title, id, posterPath, overview, releaseDateOrAirDate, seasons);
      };
      detailsXhr.onerror = function () {
        console.error("Error fetching TV show details.");
        ShowSeriesModal(title, id, posterPath, overview, releaseDateOrAirDate, seasons);
      };
      detailsXhr.open('GET', `https://api.themoviedb.org/3/tv/${id}?language=en-US`, true);
      detailsXhr.setRequestHeader("accept", "application/json");
      detailsXhr.setRequestHeader("Authorization", BEARER_TOKEN);
      detailsXhr.send();
    }
  });

  SearchList.appendChild(resultDiv);
}

function ShowModal(movieTitle, movieId, backdropPath, description, releaseDate) {
  console.log(`Show Modal: ${movieTitle}, ID: ${movieId}, Release Date: ${releaseDate}`);
  // Implement modal display logic here
}

function ShowSeriesModal(movieTitle, movieId, backdropPath, overview, releaseDate, seasons) {
  console.log(`Show Series Modal: ${movieTitle}, ID: ${movieId}, Seasons: ${seasons.length}`);
  // Implement modal display logic here
}





function ShowModal(movieTitle, movieId, backdropPath, description, releaseDate) {
    
  setStorageValue("movie_id", movieId);
  setStorageValue("movie_title", movieTitle);
  stopSnow();
  const modalContainer = document.createElement("div");
  const videoPlayer = document.createElement("div");
  const modalContent = document.createElement("div");
  const backdropImage = document.createElement("img");
  const movieDetails = document.createElement("div");
  const synopsisWrapper = document.createElement('div');
  const movieTitleHeading = document.createElement('h2');
  const releaseYear = document.createElement('p');
  const movieDescription = document.createElement('p');
  const watchButton = document.createElement("button");
  const closeButton = document.createElement('button');
  const addToListButton = document.createElement('button');
  const removeFromListButton = document.createElement("button");

  modalContent.className = 'modal-content-wrap';
  videoPlayer.className = 'movie_player';
  closeButton.type = "button";
  closeButton.innerText = "Close";
  closeButton.id = 'close-modal';
  addToListButton.type = "button";
  addToListButton.innerText = "Add to my list";
  addToListButton.id = "add-list";
  removeFromListButton.type = 'button';
  removeFromListButton.innerText = "Remove from my list";
  removeFromListButton.id = 'remove-list';
  modalContainer.className = "modal";
  backdropImage.src = "http://image.tmdb.org/t/p/w500/" + backdropPath;
  backdropImage.className = "movie-backdrop";
  movieDetails.className = 'movie-details';
  modalContainer.appendChild(backdropImage);
  synopsisWrapper.className = 'movie-syp';
  movieTitleHeading.innerText = movieTitle;
  releaseYear.innerText = releaseDate.split('-')[0];
  movieDescription.innerText = description;
  synopsisWrapper.appendChild(movieTitleHeading);
  synopsisWrapper.appendChild(releaseYear);
  synopsisWrapper.appendChild(movieDescription);

  const videoApiUrl = "https://api.themoviedb.org/3/movie/" + movieId + "/videos?language=en-US";
  const xhr = new XMLHttpRequest();
  xhr.onload = function () {
    const videoData = JSON.parse(this.responseText);
    for (let i = 0; i < videoData.results.length; i++) {
      const video = videoData.results[i];
      if (video.name.includes("Trailer")) {
        if (!document.getElementById("trailer")) {
          const trailerIframe = document.createElement('iframe');
          trailerIframe.id = "trailer";
          trailerIframe.src = "https://www.youtube.com/embed/" + video.key + "?enablejsapi=1&origin=http://youtube.com";
          trailerIframe.title = "YouTube video player";
          trailerIframe.setAttribute("frameborder", '0');
          trailerIframe.setAttribute("allowfullscreen", "true");
          trailerIframe.setAttribute("autoplay", "true");
          videoPlayer.appendChild(trailerIframe);
        }
      }
    }
  };
  xhr.open("GET", videoApiUrl, true);
  xhr.setRequestHeader("accept", "application/json");
  xhr.setRequestHeader('Authorization', BEARER_TOKEN);
  xhr.send();

  watchButton.innerText = "Watch Now";
  watchButton.id = "play_button";
  movieDetails.appendChild(synopsisWrapper);
  modalContent.appendChild(movieDetails);
  modalContent.appendChild(watchButton);
  modalContent.appendChild(closeButton);
  modalContent.appendChild(addToListButton);
  modalContent.appendChild(removeFromListButton);

  if (!OnMyList) {
    removeFromListButton.style.display = "none";
  } else {
    addToListButton.style.display = 'none';
  }
  modalContainer.appendChild(videoPlayer);
  modalContainer.appendChild(modalContent);
  modalDiv.appendChild(modalContainer);

  document.querySelector("#close-modal").addEventListener('click', () => {
      startSnow();
    modalDiv.removeChild(modalDiv.lastChild);
    
  });

  document.querySelector("#remove-list").addEventListener("click", () => {
    if (confirm("Are you sure?") == true) {
      lsdel("my_storage", movieTitle + '#' + movieId + '#' + backdropPath + '#' + description + '#' + releaseDate);
      setTimeout(function () {
        modalDiv.removeChild(modalDiv.lastChild);
      }, 500);
    } else {
      console.log("Cancelled removal");
    }
  });

  document.querySelector("#add-list").addEventListener('click', () => {
    lsadd("my_storage", movieTitle + '#' + movieId + '#' + backdropPath + '#' + description + '#' + releaseDate);
    MyMovieList.innerHTML = '';
    MyMovieList.innerText = '';
    process("my_storage");
    setTimeout(function () {
      modalDiv.removeChild(modalDiv.lastChild);
    }, 500);
  });

  document.querySelector("#play_button").addEventListener("click", async () => {
    try {
      const movieIframe = document.createElement("iframe");
      movieIframe.src = `https://vsembed.ru/embed/movie?tmdb=${movieId}&ds_lang=en`;
      movieIframe.setAttribute('referrerpolicy', 'origin');
      movieIframe.setAttribute('frameborder', '0');
      movieIframe.setAttribute("allowfullscreen", "true");
      videoPlayer.removeChild(videoPlayer.firstChild);
      videoPlayer.prepend(movieIframe);
    } catch (error) {
      console.error('Error setting up the iframe:', error);
    }
  });
  
}





function ShowSeriesModal(movieTitle, movieId, backdropPath, overview, releaseDate, seasons) {
  setStorageValue('movie_id', movieId);
  setStorageValue("movie_title", movieTitle);
  stopSnow();
  const modalDivElement = document.createElement("div");
  const modalContentWrap = document.createElement("div");
  const backdropImage = document.createElement("img");
  const movieDetailsDiv = document.createElement("div");
  const synopsisDiv = document.createElement("div");
  const titleElement = document.createElement('h2');
  const nowPlayingElement = document.createElement('p'); // New element for "Now Playing" text
  const releaseDateElement = document.createElement('p');
  const overviewElement = document.createElement('p');
  const closeButton = document.createElement("button");
  const addToListButton = document.createElement("button");
  const removeFromListButton = document.createElement("button");
  const iframeContainer = document.createElement("div");
  const playerIframe = document.createElement('iframe');
  const buttonGroupDiv = document.createElement('div');
  buttonGroupDiv.className = "movie-btn-group";
  const seasonsDiv = document.createElement("div");
  seasonsDiv.id = "season-div";
  const episodesDiv = document.createElement("div");
  episodesDiv.id = "episode-div";

  modalContentWrap.className = "modal-content-wrap";
  closeButton.type = "button";
  closeButton.innerText = "Close";
  closeButton.id = "close-modal";
  addToListButton.type = "button";
  addToListButton.innerText = "Add to my list";
  addToListButton.id = "add-list";
  removeFromListButton.type = "button";
  removeFromListButton.innerText = "Remove from my list";
  removeFromListButton.id = "remove-list";
  modalDivElement.className = "modal";
  backdropImage.src = "http://image.tmdb.org/t/p/w500/" + backdropPath;
  backdropImage.className = "movie-backdrop";
  movieDetailsDiv.className = "movie-details";
  modalDivElement.appendChild(backdropImage);
  synopsisDiv.className = 'movie-syp';
  titleElement.innerText = movieTitle;

  // Initial "Now Playing" text
  nowPlayingElement.innerText = ""; 
  nowPlayingElement.className = 'now-playing'; // Optional styling

  releaseDateElement.style.fontWeight = "bold";
releaseDateElement.innerText = releaseDate.split('-')[0];
  synopsisDiv.appendChild(titleElement);
  synopsisDiv.appendChild(nowPlayingElement); // Append the "Now Playing" element
  synopsisDiv.appendChild(releaseDateElement);
  movieDetailsDiv.appendChild(synopsisDiv);
  modalContentWrap.appendChild(movieDetailsDiv);
  buttonGroupDiv.appendChild(seasonsDiv);
  buttonGroupDiv.appendChild(episodesDiv);
  modalContentWrap.appendChild(buttonGroupDiv);
  modalContentWrap.prepend(iframeContainer);
  playerIframe.src = `https://vsembed.ru/embed/tv?tmdb=${movieId}&season=1&episode=1&ds_lang=en`;
  playerIframe.setAttribute("frameborder", '0');
  playerIframe.setAttribute("allowfullscreen", 'true');
  iframeContainer.appendChild(playerIframe);

  seasons.forEach(season => {
    const seasonButton = document.createElement("button");
    seasonButton.type = "button";
    seasonButton.className = "season-btn";
    seasonButton.innerText = season.name;
    seasonsDiv.appendChild(seasonButton);
    seasonButton.addEventListener('click', () => {
      let episodeCount = season.episode_count;
      overviewElement.innerHTML = "&emsp;" + season.overview;

      if (episodesDiv.innerHTML !== '') {
        while (episodesDiv.firstChild) {
          episodesDiv.removeChild(episodesDiv.lastChild);
        }
      }

      for (let episodeIndex = 0; episodeIndex < episodeCount; episodeIndex++) {
        let episodeNumber = episodeIndex + 1;
        const episodeButton = document.createElement("button");
        episodeButton.type = "button";
        episodeButton.className = 'episode-btn';
        episodeButton.innerText = "Ep " + episodeNumber;
        episodeButton.addEventListener("click", () => {
          if (iframeContainer.innerHTML !== '') {
            while (iframeContainer.firstChild) {
              iframeContainer.removeChild(iframeContainer.lastChild);
            }
          }

        const seasonDisplayName = season.name || `Season: ${season.season_number}`;

      // Update the "Now Playing" text
      nowPlayingElement.innerText = `Now Playing - ${seasonDisplayName}, Episode ${episodeNumber}`;


          playerIframe.src = `https://vsembed.ru/embed/tv?tmdb=${movieId}&season=${season.season_number}&episode=${episodeNumber}&ds_lang=en`;
          playerIframe.setAttribute('frameborder', '0');
          playerIframe.setAttribute('allowfullscreen', "true");
          iframeContainer.prepend(playerIframe);
        });
        episodesDiv.appendChild(episodeButton);
        synopsisDiv.appendChild(overviewElement);
      }
    });
  });

  modalContentWrap.appendChild(closeButton);
  modalContentWrap.appendChild(removeFromListButton);
  if (!OnMyList) {
    removeFromListButton.style.display = 'none';
  } else {
    addToListButton.style.display = "none";
  }

  modalDivElement.appendChild(modalContentWrap);
  modalDiv.appendChild(modalDivElement);

  var closeModalButton = document.querySelector("#close-modal");
  closeModalButton.addEventListener("click", () => {
      startSnow();
    modalDiv.removeChild(modalDiv.lastChild);
    
  });

  var removeListButton = document.querySelector("#remove-list");
  removeListButton.addEventListener('click', () => {
    if (confirm("Are you sure?") === true) {
      lsdel('my_storage', movieTitle + '#' + movieId + '#' + backdropPath + '#' + overview + '#' + releaseDate);
      setTimeout(function () {
        modalDiv.removeChild(modalDiv.lastChild);
      }, 500);
    } else {
      console.log("false");
    }
  });

  var addListButton = document.querySelector("#add-list");
  addListButton.addEventListener('click', () => {
    lsadd("my_storage", movieTitle + '#' + movieId + '#' + backdropPath + '#' + overview + '#' + releaseDate);
    MyMovieList.innerHTML = '';
    MyMovieList.innerText = '';
    process("my_storage");
    setTimeout(function () {
      modalDiv.removeChild(modalDiv.lastChild);
    }, 500);
  });
}


function lsadd(_0x541021, _0x2c8c74, _0x23d8c8) {
  var _0x2622aa = [];
  _0x2622aa = JSON.parse(localStorage != null ? localStorage.getItem(_0x541021) : getCookie(_0x541021)) || [];
  var _0x3a5f69 = JSON.parse(localStorage != null ? localStorage.getItem(_0x541021) : getCookie(_0x541021));
  if ((localStorage != null ? localStorage.getItem(_0x541021) : getCookie(_0x541021)) === null) {
    _0x2622aa.push(_0x2c8c74);
    setStorageValue(_0x541021, JSON.stringify(_0x2622aa));
    process("my_storage");
  } else {
    if (_0x3a5f69.indexOf(_0x2c8c74) == -0x1) {
      var _0x2587ac = _0x3a5f69.length;
      if (_0x2587ac >= _0x23d8c8) {
        _0x3a5f69.splice(0x0, 0x1);
        setStorageValue(_0x541021, JSON.stringify(_0x3a5f69));
        _0x2622aa.push(_0x2c8c74);
      } else {
        _0x2622aa.push(_0x2c8c74);
        setStorageValue(_0x541021, JSON.stringify(_0x2622aa));
      }
      process("my_storage");
    } else {
      alert("its already added!");
    }
  }
}
function lsdel(_0x56ba80, _0x5c8657) {
  if ((localStorage != null ? localStorage.getItem(_0x56ba80) : getCookie(_0x56ba80)) === null) {} else {
    var _0x337cea = JSON.parse(localStorage != null ? localStorage.getItem(_0x56ba80) : getCookie(_0x56ba80));
    var _0xd2144 = _0x337cea.indexOf(_0x5c8657);
    if (_0xd2144 == -0x1) {} else {
      _0x337cea.splice(_0xd2144, 0x1);
      setStorageValue(_0x56ba80, JSON.stringify(_0x337cea));
      MyMovieList.innerHTML = '';
      MyMovieList.innerText = '';
      process("my_storage");
    }
  }
}
function process(_0x4c2483) {
  if ((localStorage != null ? localStorage.getItem(_0x4c2483) : getCookie(_0x4c2483)) === null) {
    document.getElementById("movies-list").style.display = 'none';
    document.getElementsByClassName("title")[0x1].style.display = "none";
  } else {
    var _0x57227d = JSON.parse(window.localStorage.getItem(_0x4c2483));
    var _0x1e4a16 = 0x0;
    for (var _0x490526 = _0x57227d.length; _0x1e4a16 < _0x490526; _0x1e4a16++) {
      lsset('my_storage', _0x57227d[_0x1e4a16]);
    }
  }
}
function setStorageValue(_0x49ea31, _0x3742f8) {
  if (localStorage != null) {
    localStorage.setItem(_0x49ea31, _0x3742f8);
  } else {
    setCookie(_0x49ea31, _0x3742f8, 0x16c);
  }
}
function removeStorageValue(_0x50e219) {
  if (localStorage != null) {
    localStorage.removeItem(_0x50e219);
  } else {
    eraseCookie(_0x50e219);
  }
}
function getStorageValue(_0x506a24) {
  return localStorage != null ? localStorage.getItem(_0x506a24) : getCookie(_0x506a24);
}
function setCookie(_0x5cb629, _0x10b49c, _0x3fbc47) {
  var _0x131371 = '';
  if (_0x3fbc47) {
    var _0x4b240a = new Date();
    _0x4b240a.setTime(_0x4b240a.getTime() + _0x3fbc47 * 0x18 * 0x3c * 0x3c * 0x3e8);
    _0x131371 = "; expires=" + _0x4b240a.toUTCString();
  }
  document.cookie = _0x5cb629 + '=' + (_0x10b49c || '') + _0x131371 + "; path=/";
}
function getCookie(_0x39d858) {
  var _0x2ef8a1 = _0x39d858 + '=';
  var _0x1f1ef6 = document.cookie.split(';');
  for (var _0x7b5d2e = 0x0; _0x7b5d2e < _0x1f1ef6.length; _0x7b5d2e++) {
    var _0x11e31d = _0x1f1ef6[_0x7b5d2e];
    while (_0x11e31d.charAt(0x0) == " ") {
      _0x11e31d = _0x11e31d.substring(0x1, _0x11e31d.length);
    }
    if (_0x11e31d.indexOf(_0x2ef8a1) == 0x0) {
      return _0x11e31d.substring(_0x2ef8a1.length, _0x11e31d.length);
    }
  }
  return null;
}
function eraseCookie(_0x14a41a) {
  document.cookie = _0x14a41a + "=; Max-Age=-99999999;";
}

let snowInterval;
let canvas = document.getElementById("snowCanvas");
let ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let snowflakes = [];
let maxSnowflakes = 100;  // Set a limit for the maximum number of snowflakes

function startSnow() {
    // Create snowflakes at a slower pace (longer interval for fewer snowflakes)
    snowInterval = setInterval(createSnowflake, 300); // Adjusted to 300ms for fewer snowflakes

    // Update and draw snowflakes every frame
    function animate() {
        updateSnowflakes();
        requestAnimationFrame(animate);
    }

    animate(); // Start the animation loop
}

function stopSnow() {
    // Stop the snow animation by clearing the interval
    clearInterval(snowInterval);

    // Clear snowflakes from the screen
    snowflakes = [];
    canvas.width = canvas.width; // Clears the canvas
}

function createSnowflake() {
    // Only create a new snowflake if the number of existing snowflakes is below the limit
    if (snowflakes.length < maxSnowflakes) {
        let x = Math.random() * canvas.width;
        let y = -10; // Start above the screen
        let radius = Math.random() * 3 + 1; // Smaller size for snowflakes
        let speed = Math.random() * 0.5 + 0.2; // Slower falling speed
        let wind = Math.random() * 0.5 - 0.25; // Wind effect (left or right)

        snowflakes.push({ x, y, radius, speed, wind });
    }
}

function updateSnowflakes() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear the canvas on each frame

    for (let i = 0; i < snowflakes.length; i++) {
        let snowflake = snowflakes[i];

        // Update the position of the snowflake
        snowflake.y += snowflake.speed;
        snowflake.x += snowflake.wind;

        // Reset snowflake to the top if it goes off-screen
        if (snowflake.y > canvas.height) {
            snowflake.y = -10;
            snowflake.x = Math.random() * canvas.width;
        }

        // Draw the snowflake
        ctx.beginPath();
        ctx.arc(snowflake.x, snowflake.y, snowflake.radius, 0, Math.PI * 2);
        ctx.fillStyle = "white"; // Snowflake color
        ctx.fill();
        ctx.closePath();
    }
}
