// script.js for NSS Awareness Website

// List of suspicious keywords to check for in messages
const suspiciousKeywords = [
    'urgent', 'verify', 'otp', 'password', 'blocked', 
    'free', 'won', 'reward', 'click here'
];

// List of shortened link domains to check for
const shortenedDomains = ['bit.ly', 'tinyurl', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly'];

// Theme toggle functionality
document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.querySelector('.theme-toggle');
    const themeIcon = document.getElementById('themeIcon');
    
    // Check for saved theme or prefer-color-scheme
    const savedTheme = localStorage.getItem('theme') || 
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeIcon.className = 'fas fa-sun';
    }
    
    themeToggle.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        
        if (currentTheme === 'dark') {
            document.documentElement.removeAttribute('data-theme');
            themeIcon.className = 'fas fa-moon';
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeIcon.className = 'fas fa-sun';
            localStorage.setItem('theme', 'dark');
        }
    });
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
});

/**
 * Detects if a message is phishing, suspicious, or safe
 * @param {string} message - The message to analyze
 * @returns {object} - Object containing classification, score, and reasons
 */
function detectPhishing(message) {
    let score = 0;
    let reasons = [];
    
    // Convert message to lowercase for case-insensitive checking
    const lowerMessage = message.toLowerCase();
    
    // Check for suspicious keywords
    for (const keyword of suspiciousKeywords) {
        if (lowerMessage.includes(keyword)) {
            score += 1;
            reasons.push(`Contains suspicious word: "${keyword}"`);
        }
    }
    
    // Check for insecure HTTP links (but not secure HTTPS)
    if (lowerMessage.includes('http://') && !lowerMessage.includes('https://')) {
        score += 1;
        reasons.push('Contains insecure HTTP link (not HTTPS)');
    }
    
    // Check for shortened links
    for (const domain of shortenedDomains) {
        if (lowerMessage.includes(domain)) {
            score += 1;
            reasons.push(`Contains shortened link: ${domain}`);
            break; // Only count once if multiple shortened links
        }
    }
    
    // Determine classification based on score
    let classification;
    if (score >= 5) {
        classification = "Phishing";
    } else if (score >= 3) {
        classification = "Suspicious";
    } else {
        classification = "Safe";
    }
    
    // Return the result object
    return {
        classification: classification,
        score: score,
        reasons: reasons
    };
}

/**
 * Main function called when user clicks "Check Message" button
 * Reads input, analyzes it, and displays results
 */
function checkMessage() {
    // Get the message from the textarea
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value.trim();
    
    // Get the result and reasons elements
    const resultElement = document.getElementById('result');
    const reasonsElement = document.getElementById('reasons');
    const resultTitle = document.getElementById('resultTitle');
    const scoreValue = document.getElementById('scoreValue');
    const scoreFill = document.getElementById('scoreFill');
    const resultContainer = document.getElementById('resultContainer');
    const resultIcon = resultContainer.querySelector('.result-icon i');
    
    // Check if message is empty
    if (message === '') {
        resultTitle.textContent = 'No Message Provided';
        resultElement.textContent = 'Please enter a message to analyze.';
        resultContainer.style.borderLeft = '4px solid orange';
        resultIcon.className = 'fas fa-question-circle';
        resultIcon.style.color = 'orange';
        reasonsElement.innerHTML = '<div class="empty-state"><i class="fas fa-clipboard-list"></i><p>Please enter a message first</p></div>';
        scoreValue.textContent = '0';
        scoreFill.style.width = '0%';
        return;
    }
    
    // Analyze the message
    const result = detectPhishing(message);
    
    // Calculate percentage for score bar (max score is 11: 9 keywords + 1 for http + 1 for shortened links)
    const maxPossibleScore = 10;
    const scorePercentage = (result.score / maxPossibleScore) * 100;
    
    // Update UI based on result
    scoreValue.textContent = result.score;
    scoreFill.style.width = `${scorePercentage}%`;
    
    // Set colors and icons based on classification
    let borderColor, iconClass, iconColor, titleColor;
    
    switch(result.classification) {
        case 'Phishing':
            borderColor = '#dc2626';
            iconClass = 'fas fa-exclamation-triangle';
            iconColor = '#dc2626';
            titleColor = '#dc2626';
            resultTitle.textContent = '⚠️ HIGH RISK: PHISHING DETECTED';
            break;
            
        case 'Suspicious':
            borderColor = '#f59e0b';
            iconClass = 'fas fa-exclamation-circle';
            iconColor = '#f59e0b';
            titleColor = '#f59e0b';
            resultTitle.textContent = '⚠️ CAUTION: SUSPICIOUS CONTENT';
            break;
            
        case 'Safe':
            borderColor = '#10b981';
            iconClass = 'fas fa-check-circle';
            iconColor = '#10b981';
            titleColor = '#10b981';
            resultTitle.textContent = '✅ SAFE: NO THREATS DETECTED';
            break;
    }
    
    // Update result container styling
    resultContainer.style.borderLeft = `4px solid ${borderColor}`;
    resultIcon.className = iconClass;
    resultIcon.style.color = iconColor;
    resultTitle.style.color = titleColor;
    
    // Display result message
    resultElement.textContent = `This message has been classified as ${result.classification.toUpperCase()}. Score: ${result.score}/10.`;
    resultElement.style.color = getComputedStyle(document.documentElement).getPropertyValue('--text-primary');
    
    // Display reasons or safe message
    if (result.reasons.length > 0) {
        let reasonsHTML = '';
        result.reasons.forEach(reason => {
            reasonsHTML += `
                <div class="reason-item">
                    <i class="fas fa-exclamation-circle"></i>
                    <span>${reason}</span>
                </div>
            `;
        });
        reasonsElement.innerHTML = reasonsHTML;
    } else {
        reasonsElement.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle" style="color: #10b981;"></i>
                <p>No suspicious patterns detected in this message.</p>
            </div>
        `;
    }
    
    // If message is safe, show congratulations
    if (result.classification === 'Safe' && result.reasons.length === 0) {
        reasonsElement.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shield-alt" style="color: #10b981; font-size: 2.5rem;"></i>
                <h4 style="color: #10b981; margin-bottom: 10px;">Great News!</h4>
                <p>This message appears to be safe. No phishing indicators were found.</p>
                <p style="font-size: 0.9rem; margin-top: 10px;">Always remain cautious with unsolicited messages.</p>
            </div>
        `;
    }
    
    // Scroll to results section
    const resultSection = document.getElementById('analyzer');
    if (resultSection) {
        window.scrollTo({
            top: resultSection.offsetTop + 300,
            behavior: 'smooth'
        });
    }
}

/**
 * Example messages for testing (optional - can be removed)
 */
const exampleMessages = [
    {
        title: "Bank Urgent Alert",
        message: "URGENT: Your bank account has been BLOCKED. Click here to VERIFY: http://bank-verify.bit.ly/secure"
    },
    {
        title: "Free Reward",
        message: "Congratulations! You've WON a FREE iPhone! Click here to claim your REWARD: bit.ly/free-iphone"
    },
    {
        title: "OTP Request",
        message: "Your OTP for transaction is 123456. Do not share with anyone. Bank never asks for your PASSWORD."
    },
    {
        title: "Safe Message",
        message: "Hi, just checking in to see if you received my email about our meeting tomorrow. Thanks!"
    }
];

/**
 * Load example message for testing (optional)
 */
function loadExample(index) {
    if (index >= 0 && index < exampleMessages.length) {
        const messageInput = document.getElementById('messageInput');
        messageInput.value = exampleMessages[index].message;
        
        // Optional: Show which example was loaded
        const exampleInfo = document.createElement('div');
        exampleInfo.innerHTML = `<small><i>Example loaded: ${exampleMessages[index].title}</i></small>`;
        exampleInfo.style.color = '#6b7280';
        exampleInfo.style.marginTop = '10px';
        
        // Remove previous example info if exists
        const prevInfo = document.querySelector('.example-info');
        if (prevInfo) prevInfo.remove();
        
        exampleInfo.className = 'example-info';
        messageInput.parentNode.insertBefore(exampleInfo, messageInput.nextSibling);
    }
}

// Add example buttons if you want to include them (optional)
// You can add these buttons in HTML if needed:
// <div class="example-buttons">
//     <button onclick="loadExample(0)">Bank Alert Example</button>
//     <button onclick="loadExample(1)">Free Reward Example</button>
//     <button onclick="loadExample(2)">OTP Request Example</button>
//     <button onclick="loadExample(3)">Safe Message Example</button>
// </div>