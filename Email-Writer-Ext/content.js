console.log("Email Writer Assistant content script loaded");
  function getEmailContent() {
    const emailBody = [
      '.h7',
      'a3s.aiL',
      '.gmail_quote',
      '[role="presentation"] '
    ];
    for (const selector of emailBody) {
      const element = document.querySelector(selector);
      if (element) {
        return element.innerText.trim();
      }
    }
    return 'No email content found.';
  }
function findComposeToolbar() {
 const toolbars = document.querySelectorAll('.aDh, .btC, [role="dialog"],.gU.Up');
 for (const toolbar of toolbars) {
   if (toolbar.querySelector('.aDh, .btC')) {
     return toolbar.querySelector('.aDh, .btC');
   }
 }
}
function createAIButton() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3 ai-reply-button';
  button.style.marginRight = '8px';
  button.setAttribute('role', 'button');
  button.textContent = 'AI Reply';
  button.setAttribute('data-tooltip', 'AI Reply');
  return button;
}
 function injectbutton() {
  // Remove any existing AI buttons to avoid duplicates
  const existingButtons = document.querySelectorAll('.ai-reply-button');
  existingButtons.forEach(b => b.remove());

  const toolbar = findComposeToolbar();
  if (!toolbar) {
    console.log("Compose toolbar not found for button injection");
    return;
  }

  if (toolbar.querySelector('.ai-reply-button')) {
    // Already injected for this toolbar
    return;
  }

  console.log("Injecting AI Reply button");
  const aiButton = createAIButton();
  toolbar.insertBefore(aiButton, toolbar.firstChild);

  aiButton.addEventListener('click', async () => {
    const originalText = aiButton.textContent;
    try {
      aiButton.textContent = '⏳';
      aiButton.disabled = true;

      const emailContent = getEmailContent();
      const response = await fetch('http://localhost:8080/api/email/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emailContent: emailContent,
          tone: 'professional'
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.text();
      const ComposeBox = document.querySelector('div[aria-label="Message Body"], [role="textbox"][contenteditable="true"]');
      if (ComposeBox) {
        ComposeBox.focus();
        document.execCommand('insertText', false, data);
      } else {
        console.warn('Compose box not found to insert response');
      }
    } catch (error) {
      console.error('Error handling AI button click:', error);
      // If a CORS error occurs, it will appear in the console here.
    } finally {
      aiButton.disabled = false;
      aiButton.textContent = originalText;
    }
  });
 }
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    const addedNodes = Array.from(mutation.addedNodes);
    const hasComposeElement = addedNodes.some((node) => {
      if (node.nodeType !== Node.ELEMENT_NODE) return false;
      return node.matches('.aDh,.btC,[role="dialog"]') ||
             node.querySelector('.aDh,.btC,[role="dialog"]');
    });
    if (hasComposeElement) {
      console.log("Compose window detected");
      // Here you can add code to inject your UI or functionality
      setTimeout(injectbutton, 500); // Delay to ensure elements are loaded
      break; // No need to check further mutations
    }
  }
});
observer.observe(document.body, { childList: true, subtree: true });