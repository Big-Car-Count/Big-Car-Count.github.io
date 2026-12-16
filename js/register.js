const REGISTER_URL = "https://script.google.com/macros/s/AKfycbzTKENIGp3Roy4QWw6WLwmGpKKol-8ymCLqPsEspI6hg8dVmUeOd8cs_lEYo8F6uhvRBw/exec";

function registerDevice(event){
  event.preventDefault();

  var button = document.getElementById("registerbutton");
  var email = document.getElementById("email").value.trim();
  var email2 = document.getElementById("email2").value.trim();

  if(!validateEmail(email)){
    showFormError("Please enter a valid email address.");
    return;
  }

  if(email != email2){
    showFormError("The email addresses don't match.");
    return;
  }

  showFormError("");
  button.disabled = true;
  button.innerHTML = '<img src="/images/spinner.svg" width="30" height="30" alt=""> Registering…';

  var params = new URLSearchParams({
    email: email,
    did: getCookie("BCC_id")
  });

  fetch(REGISTER_URL + "?" + params.toString(), {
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
      setCookie("registered","true");
      closeregistration();
    } else {
      console.log(data);
      throw new Error('Registration rejected');
    }
  })
  .catch(error => {
    console.error('Error:', error); // Log any errors
    showFormError("Sorry, registration failed. Check your internet connection and try again.");
    button.disabled = false;
    button.textContent = "Register";
  });

}

function showFormError(message) {
  document.getElementById("formerror").textContent = message;
}

function validateEmail(email) {
  var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function closeregistration(){
  var reg = getCookie("registered");

  if(reg === "true"){
    var form = document.getElementById("registrationform");
    form.innerHTML = '<div class="card"><p><b>Your device is registered.</b> Thank you!</p></div>';
  }

}

document.getElementById("registerform").addEventListener("submit", registerDevice);
closeregistration();
