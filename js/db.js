let db;
let firstbuttonname;
let lastPlate = "";
let duplicatebuttonname;

const UPLOAD_URL = "https://script.google.com/macros/s/AKfycbzFM5RbJhfMp4" +
  "d3SvRtH-9RpHiHWtMrft8Rl0OBUCWpt1ypBbsAQXvN8rPNlciW8tCD/exec";

// Rough bounding box of the UK, including Northern Ireland and Shetland
const UK_BOUNDS = { minLat: 49.8, maxLat: 61, minLng: -8.8, maxLng: 2 };

function openDatabase() {
  return new Promise(function(resolve, reject) {
    let openRequest = indexedDB.open('formDB', 1);

    openRequest.onupgradeneeded = function(e) {
      let db = e.target.result;
      if (!db.objectStoreNames.contains('formData')) {
        db.createObjectStore('formData', { autoIncrement: true });
      }
    };

    openRequest.onsuccess = function(e) {
      db = e.target.result;
      resolve(db);
    };

    openRequest.onerror = function(e) {
      console.log('Error opening database');
      console.dir(e);
      reject(e);
    };
  });
}
const dbReady = openDatabase();


function saveData(nplate, time, button, lat, lng, did) {
  let data = {
    nplate: nplate,
    time: time,
    button: button,
    lat: lat,
    lng: lng,
    did: did
  };

  return dbReady.then(function(db) {
    return new Promise(function(resolve, reject) {
      let transaction = db.transaction(['formData'], 'readwrite');
      let store = transaction.objectStore('formData');
      store.add(data);
      transaction.oncomplete = resolve;
      transaction.onerror = function(e) {
        console.log('Error saving data');
        console.dir(e);
        reject(e);
      };
    });
  });
}

function submitPlate(buttonname, force){

  var consent = getCookie("BCC_consent");
  if(consent != 'true'){
    firstbuttonname = buttonname;
    openDialog('firsttime');
    return null
  }

  console.log("Validating Input");
  var nplate = document.getElementById("nplate").value;

  if(nplate === ""){
    showToast("Type a number plate first");
    document.getElementById("nplate").focus();
    return;
  }

  if(!validNumberPlate(nplate)){
    document.getElementById('invalidplatename').textContent = nplate;
    openDialog('invalidplate');
    return;
  }

  if(coords.latitude === null){
    showToast("We need your location before you can submit. Check location is turned on.", null, 4000);
    return;
  }

  var lng = Number(coords.longitude);
  var lat = Number(coords.latitude);

  if(lng > UK_BOUNDS.maxLng || lng < UK_BOUNDS.minLng || lat > UK_BOUNDS.maxLat || lat < UK_BOUNDS.minLat){
    showToast("You don't seem to be in the UK. This survey only covers UK vehicles.", null, 4000);
    return;
  }

  if(nplate === lastPlate && !force){
    duplicatebuttonname = buttonname;
    document.getElementById('duplicateplatename').textContent = nplate;
    openDialog('duplicate');
    return;
  }

  var did = getCookie("BCC_id");
  var currentDateTime = new Date().toString();

  saveData(nplate, currentDateTime, buttonname, lat.toFixed(8), lng.toFixed(8), did)
    .then(function() {
      lastPlate = nplate;
      if(buttonname == "notparked"){
        flash_tick("Saved. Remember we're mainly looking for parked vehicles.");
      } else {
        flash_tick();
      }
      checkDatabase();
    })
    .catch(function() {
      showToast("Sorry, that observation couldn't be saved. Please try again.", null, 4000);
    });

}

function closeDuplicate(submit) {
  closeDialog('duplicate');
  if(submit){
    submitPlate(duplicatebuttonname, true);
  } else {
    document.getElementById('nplate').focus();
  }
}


function sendRequest(data, key){

  console.log("Sending " + key + " " + data.nplate);
  uploading = true;

  var params = new URLSearchParams({
    plate: data.nplate,
    time: data.time,
    parking_type: data.button,
    latitude: data.lat,
    longitude: data.lng,
    did: data.did
  });

  fetch(UPLOAD_URL + "?" + params.toString(), {
      redirect: "follow",
      method: "GET",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      }
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    return response.json(); // Parse the JSON response
  })
  .then(data => {
    if(data.result == "success"){
      return deleteFormData(key);
    } else {
      console.log("Failed to submit ");
      console.log(data);
    }
  })
  .catch(error => {
    console.error('Error:', error); // Log any errors
  })
  .finally(() => {
    uploading = false;
  });
}


function deleteFormData(id) {
  console.log("Deleting " + id);
  return new Promise(function(resolve) {
    let transaction = db.transaction(['formData'], 'readwrite');
    let store = transaction.objectStore('formData');
    store.delete(id);
    transaction.oncomplete = resolve;
    transaction.onerror = function(e) {
      console.log('Error deleting data');
      console.dir(e);
      resolve();
    };
  });
}

let uploading = false;

function showPending(count) {
  var pending = document.getElementById('pending');
  if (count > 0) {
    pending.textContent = count + (count == 1 ? " observation" : " observations") + " waiting to upload";
  } else {
    pending.textContent = "";
  }
}

function checkDatabase() {
  if(uploading) {
    console.log("Skipping check");
    return
  }

  var offlineIcon = document.getElementById('nointernet');
  var syncIcon = document.getElementById('loading');

  dbReady.then(function(db) {
    let transaction = db.transaction(['formData'], 'readonly');
    let store = transaction.objectStore('formData');

    store.count().onsuccess = function(event) {
      showPending(event.target.result);
    };

    if (!navigator.onLine) {
      console.log("No internet");
      offlineIcon.classList.add('show');
      syncIcon.classList.remove('show');
      return;
    }
    offlineIcon.classList.remove('show');

    // Get the first record from store
    store.openCursor().onsuccess = function(event) {
      let cursor = event.target.result;
      if (cursor) {
        syncIcon.classList.add('show');
        sendRequest(cursor.value, cursor.key);
      } else {
        syncIcon.classList.remove('show');
      }
    };
  });

}

// Check the database every 3 seconds
setInterval(checkDatabase, 3000);
window.addEventListener('online', checkDatabase);
window.addEventListener('offline', checkDatabase);


// Wire up the survey page
document.getElementById('nplate').addEventListener('input', transformInput);
document.querySelectorAll('.choice').forEach(function(button) {
  button.addEventListener('click', function() {
    submitPlate(button.dataset.type);
  });
});
document.getElementById('locationretry').addEventListener('click', shareCoords);

updateCoords();
checkDatabase();
