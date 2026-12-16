// Feedback after a successful submission
function flash_tick(message){

  var tick = document.getElementById('success');
  tick.classList.add('show');

  var platediv = document.getElementById("nplate");
  platediv.value = "";
  platediv.classList.remove("valid", "invalid");
  platediv.focus();

  showToast(message || "Observation saved", "ok", message ? 3500 : 1500);
  if (navigator.vibrate) {
    navigator.vibrate(50);
  }

  setTimeout(function() {
      tick.classList.remove('show');
  }, 1200);

  // Increment the count
  var count = Number(getCookie("BCC_count")) + 1;
  setCookie("BCC_count", count);

}

// Makes numberplates upper case
function transformInput() {
  var inputElement = document.getElementById('nplate');
  var inputValue = inputElement.value;

  // Transform to uppercase
  var upperCaseValue = inputValue.toUpperCase();

  // Remove special characters
  var cleanedValue = upperCaseValue.replace(/[^A-Z0-9]/g, '');

  // Update the input field
  inputElement.value = cleanedValue;

  var valid = validNumberPlate(cleanedValue);
  inputElement.classList.toggle("valid", valid);
  inputElement.classList.toggle("invalid", !valid && cleanedValue !== "");
}


// Valid Number plate
function validNumberPlate(vrm){

  if(/^[A-HJ-PR-Y][A-HJ-PR-Y][0-25-7][0-9][A-HJ-PR-Z][A-HJ-PR-Z][A-HJ-PR-Z]$/.test(vrm)){
    console.log(vrm + " post-2001 plate");
    return true
  } else if (/^[A-HJ-NPR-TV-Y][0-9]{1,3}[A-HJ-PR-TV-Y][A-HJ-PR-TV-Y][A-HJ-PR-TV-Y]$/.test(vrm)){
    console.log(vrm + " 1983 to 2001 plate");
    return true
  } else if (/^[A-HJ-PR-Y][A-HJ-PR-Y][A-HJ-PR-Y][0-9]{1,3}[A-HJ-NPR-TV-Y]$/.test(vrm)){
    console.log(vrm + " 1963 to 1984 plate");
    return true
  } else if (/^[A-Z]{1,3}[0-9]{1,4}$/.test(vrm)){
    console.log(vrm + " Dateless letters first or NI plate");
    return true
  } else if (/^[0-9]{1,4}[A-Z]{1,3}$/.test(vrm)){
    console.log(vrm + " Dateless numbers first plate");
    return true
  } else {
    return false
  }
}

// Location
let coords = { latitude: null, longitude: null, accuracy: null };
let watchId = null;
let locationTimer = null;

function setLocationStatus(text, state, showRetry) {
  var loc = document.getElementById("location");
  loc.textContent = text;
  loc.classList.toggle("ok", state === "ok");
  loc.classList.toggle("error", state === "error");
  document.getElementById("locationretry").hidden = !showRetry;
}

function updateCoords() {
  console.log("Watching Location");
  if (!navigator.geolocation) {
    setLocationStatus("Location is not supported by this browser", "error", false);
    return;
  }

  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
  }
  setLocationStatus("Finding your location…", null, false);

  watchId = navigator.geolocation.watchPosition(function(position) {
    clearTimeout(locationTimer);
    coords.latitude = position.coords.latitude.toFixed(8);
    coords.longitude = position.coords.longitude.toFixed(8);
    coords.accuracy = Math.round(position.coords.accuracy);
    setLocationStatus("Location found (±" + coords.accuracy + " m)", "ok", false);
    document.getElementById("location").title = coords.latitude + ", " + coords.longitude;
  }, function(error) {
    console.log("Location error", error);
    if (error.code === error.PERMISSION_DENIED) {
      clearTimeout(locationTimer);
      setLocationStatus("Location blocked. Allow it in your browser settings", "error", true);
    } else if (coords.latitude === null) {
      setLocationStatus("Can't find your location", "error", true);
    }
  }, { enableHighAccuracy: true, maximumAge: 10000 });

  clearTimeout(locationTimer);
  locationTimer = setTimeout(function() {
    if (coords.latitude === null) {
      setLocationStatus("Still looking. Check location is turned on", "error", true);
    }
  }, 15000);
}

function shareCoords() {
  console.log("Sharing Location");
  updateCoords();
}

// Dialogs
function openDialog(id) {
  var dialog = document.getElementById(id);
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeDialog(id) {
  var dialog = document.getElementById(id);
  if (typeof dialog.close === "function") {
    dialog.close();
  } else {
    dialog.removeAttribute("open");
  }
}

function closeInvalidplate() {
  closeDialog('invalidplate');
  document.getElementById('nplate').focus();
}


function closefirsttime(check) {
  closeDialog('firsttime');
  if(check){
    setCookie('BCC_consent','true');
    submitPlate(firstbuttonname);
  }
}
