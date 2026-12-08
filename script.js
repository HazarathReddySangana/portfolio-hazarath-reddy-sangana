/*
 * File: script.js
 * What: Interactive client-side behavior for Hazarath Reddy Sangana's portfolio.
 * Where used: Loaded at the end of <body> in index.html (<script src="script.js"></script>).
 */

(function () {
  // ==========================================================================
  // 1. Mobile Burger Menu Toggle
  // What: Toggles the mobile navigation drawer and updates ARIA state.
  // Where used: <nav class="top"> (#burger button and #menu links) in index.html.
  // ==========================================================================
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');

  burger.addEventListener('click', function () {
    var isOpen = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', isOpen);
    burger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });

  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      menu.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  // ==========================================================================
  // 2. Interactive Contact Form Handling
  // What: Validates inputs, submits messages via FormSubmit AJAX to Gmail,
  //       and provides a mailto: fallback if offline or opened via file://.
  // Where used: <section id="contact"> (#cf, #cn, #ce, #cm, #fstatus) in index.html.
  // ==========================================================================
  var cf = document.getElementById('cf');
  var fs = document.getElementById('fstatus');
  var submitBtn = cf.querySelector('button[type="submit"]');
  var TARGET_EMAIL = 'sanganahazarathreddy@gmail.com';
  var formFields = [].slice.call(cf.querySelectorAll('input, textarea'));

  formFields.forEach(function (field) {
    field.addEventListener('input', function () {
      field.classList.remove('invalid');
    });
  });

  function showMailtoFallback(prefixText, mailtoLink, color) {
    fs.textContent = '';
    fs.style.color = color;
    fs.appendChild(document.createTextNode(prefixText + ' '));
    var link = document.createElement('a');
    link.href = mailtoLink;
    link.textContent = 'Click here to open your email app';
    fs.appendChild(link);
    fs.appendChild(document.createTextNode(' or email ' + TARGET_EMAIL + ' directly.'));
  }

  cf.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstInvalid = null;

    formFields.forEach(function (field) {
      var val = field.value.trim();
      var badEmail = field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      if (!val || badEmail) {
        field.classList.add('invalid');
        if (!firstInvalid) firstInvalid = field;
      } else {
        field.classList.remove('invalid');
      }
    });

    if (firstInvalid) {
      fs.style.color = '#EF4444';
      fs.textContent = 'Please provide your name, a valid email address, and a message.';
      firstInvalid.focus();
      return;
    }

    var name = document.getElementById('cn').value.trim();
    var email = document.getElementById('ce').value.trim();
    var message = document.getElementById('cm').value.trim();
    var subject = 'Opportunity Inquiry from ' + name;
    var mailtoBody = 'Name: ' + name + '\nEmail: ' + email + '\n\nMessage:\n' + message;
    var mailtoLink = 'mailto:' + TARGET_EMAIL + '?subject=' +
      encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(mailtoBody);

    if (window.location.protocol === 'file:') {
      showMailtoFallback('Opening your email client to send to ' + TARGET_EMAIL + '.', mailtoLink, 'var(--teal)');
      window.location.href = mailtoLink;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    fs.style.color = 'var(--muted)';
    fs.textContent = 'Sending your message...';

    fetch('https://formsubmit.co/ajax/' + TARGET_EMAIL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        name: name,
        email: email,
        message: message,
        _subject: subject,
        _replyto: email,
        _template: 'table'
      })
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function (result) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
        if (result.ok && result.data && (result.data.success === true || result.data.success === 'true')) {
          fs.style.color = 'var(--teal)';
          fs.textContent = 'Thank you, ' + name + '! Your message has been sent to ' + TARGET_EMAIL + '.';
          cf.reset();
        } else {
          showMailtoFallback('Could not send automatically right now.', mailtoLink, 'var(--amber)');
        }
      })
      .catch(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
        showMailtoFallback('Could not send automatically right now.', mailtoLink, 'var(--amber)');
      });
  });

  // ==========================================================================
  // 3. Contribution Calendar Heatmap Renderer
  // What: Builds the 52x7 contribution activity grid (72 contributions).
  // Where used: <div id="cal"> inside <section id="github"> in index.html.
  // ==========================================================================
  var cal = document.getElementById('cal');
  var contributionGrid = '';

  // Distribution modeled after the 72 contributions screenshot (clustered in summer & autumn)
  for (var w = 0; w < 52; w++) {
    for (var d = 0; d < 7; d++) {
      var lvl = 0;
      if (w >= 30 && w <= 48) { // June - November peak activity
        if (d === 1 || d === 3 || d === 5) {
          if (w === 32 || w === 37 || w === 42 || w === 46) {
            lvl = 4; // Dark green
          } else if (w % 3 === 0) {
            lvl = 3;
          } else if (w % 2 === 0) {
            lvl = 2;
          } else {
            lvl = 1;
          }
        } else if (d === 2 && w >= 40) {
          lvl = (w % 2 === 0) ? 2 : 1;
        }
      } else if (w >= 22 && w < 30) {
        if ((d === 2 || d === 4) && w % 2 === 0) {
          lvl = 1;
        }
      }
      contributionGrid += '<i data-l="' + lvl + '" title="Week ' + (w + 1) + '"></i>';
    }
  }
  cal.innerHTML = contributionGrid;

  // ==========================================================================
  // 4. Live GitHub REST API Integration
  // What: Fetches live profile counts and latest repositories from GitHub.
  // Where used: #statRepos, #statFollowers, #apiStatusText, #repoContainer,
  //             and #repoCountLabel inside <section id="github"> in index.html.
  // ==========================================================================
  var GITHUB_USERNAME = 'HazarathReddySangana';

  // A. Fetch User Profile Details from GitHub API
  fetch('https://api.github.com/users/' + GITHUB_USERNAME)
    .then(function (res) {
      if (!res.ok) throw new Error('Status: ' + res.status);
      return res.json();
    })
    .then(function (data) {
      if (data.public_repos !== undefined) {
        document.getElementById('statRepos').textContent = data.public_repos;
      }
      if (data.followers !== undefined) {
        document.getElementById('statFollowers').textContent = data.followers;
      }
      // Preserve professional profile.jpg as primary image
      var statusPill = document.getElementById('apiStatusText');
      if (statusPill) {
        statusPill.textContent = 'Live Connected: @' + data.login + ' (' + data.public_repos + ' repos)';
      }
    })
    .catch(function (err) {
      console.log('GitHub API info cached/fallback used:', err);
      var statusPill = document.getElementById('apiStatusText');
      if (statusPill) statusPill.textContent = 'GitHub: @' + GITHUB_USERNAME + ' (Verified Profile)';
    });

  // B. Fetch Repositories from GitHub API
  var langColors = {
    'JavaScript': '#f1e05a',
    'HTML': '#e34c26',
    'CSS': '#563d7c',
    'Python': '#3572A5',
    'Power BI': '#f2c811',
    'Java': '#b07219',
    'SQL': '#e38c00'
  };

  fetch('https://api.github.com/users/' + GITHUB_USERNAME + '/repos?sort=updated&per_page=9')
    .then(function (res) {
      if (!res.ok) throw new Error('Status: ' + res.status);
      return res.json();
    })
    .then(function (repos) {
      if (!Array.isArray(repos) || repos.length === 0) return;

      var container = document.getElementById('repoContainer');
      var countLabel = document.getElementById('repoCountLabel');
      if (countLabel) countLabel.textContent = 'Showing ' + repos.length + ' latest repositories';

      var html = '';
      repos.forEach(function (repo) {
        var lang = repo.language || 'Data / Code';
        var color = langColors[lang] || '#0ea5e9';
        var desc = repo.description || 'Public repository by Hazarath Reddy Sangana.';
        if (desc.length > 90) desc = desc.slice(0, 87) + '...';

        html += '<div class="api-repo-item">' +
          '<a class="title" href="' + repo.html_url + '" target="_blank" rel="noopener">' + repo.name + '</a>' +
          '<p>' + desc + '</p>' +
          '<div class="api-repo-meta">' +
          '<span><span class="lang-dot" style="background:' + color + ';"></span>' + lang + '</span>' +
          '<span>⭐ ' + repo.stargazers_count + '</span>' +
          '<span>🍴 ' + repo.forks_count + '</span>' +
          '</div>' +
          '</div>';
      });

      container.innerHTML = html;
    })
    .catch(function (err) {
      console.log('Using default project cards for repositories:', err);
      var countLabel = document.getElementById('repoCountLabel');
      if (countLabel) countLabel.textContent = 'Displaying 4 highlighted repositories';
    });

})();
