/**
 * Home page copy. `tools` link to tool pages by id; `article` is rendered by
 * components/ToolArticle.jsx (same block types as content/articles.js).
 */
export const HOME = {
  h1: 'Free QR Code Generator Online',
  intro: [
    'Create QR codes quickly with GenerateQRFast. Choose a tool for URLs, WiFi, text, WhatsApp, contact details, email, SMS, phone numbers, images, videos, and more.',
    'Select the QR code type you need, enter the required information, generate your code, and download it for print or digital use.',
  ],

  toolsHeading: 'Choose a QR Code Generator',
  tools: [
    { id: 'url', name: 'URL QR Code Generator', text: 'Turn any website or web link into a scannable QR code.' },
    { id: 'text', name: 'Text QR Code Generator', text: 'Create a QR code for plain text, notes, messages, or instructions.' },
    { id: 'wifi', name: 'WiFi QR Code Generator', text: 'Share WiFi network details with a simple scan.' },
    {
      id: 'whatsapp',
      name: 'WhatsApp QR Code Generator',
      text: 'Create a QR code that helps users start a WhatsApp conversation.',
    },
    {
      id: 'google-review',
      name: 'Google Review QR Code',
      text: 'Turn your Google review link into a QR code for customer feedback.',
    },
    {
      id: 'vcard',
      name: 'vCard QR Code Generator',
      text: 'Share your name, phone number, email, company, and other contact details.',
    },
    {
      id: 'email',
      name: 'Email QR Code Generator',
      text: 'Create a QR code for an email address with an optional subject and message.',
    },
    { id: 'sms', name: 'SMS QR Code Generator', text: 'Generate a QR code for a phone number and pre-filled text message.' },
    { id: 'phone', name: 'Phone Number QR Code Generator', text: 'Create a QR code that opens the phone dialer with your number.' },
    { id: 'image', name: 'Image to QR Code', text: 'Create a QR code that opens a photo, graphic, or other image.' },
    { id: 'video', name: 'Video to QR Code', text: 'Share videos through a QR code that users can scan and watch.' },
    { id: 'file', name: 'File QR Code Generator', text: 'Share a PDF or other document through a scannable link.' },
  ],

  article: [
    {
      heading: 'A Free QR Code Generator for Everyday Use',
      blocks: [
        'GenerateQRFast helps individuals, businesses, teachers, event organizers, and customers create QR codes for practical everyday purposes. Whether you want to share a website, provide guest Wi-Fi access, distribute contact information, or make a document easier to access, you can choose a QR code type that matches your needs.',
        'Standard QR codes are generated directly in your browser and can be downloaded in supported image formats without creating an account.',
      ],
    },
    {
      heading: 'How to Create a QR Code',
      blocks: [
        {
          steps: [
            'Choose the QR code generator you need.',
            'Enter your information.',
            'Generate the QR code.',
            'Scan it to test the result.',
            'Download and use it.',
          ],
        },
      ],
    },
    {
      heading: 'Choose the Right QR Code for Your Purpose',
      blocks: [
        'Start with what someone should be able to do after scanning your code:',
        {
          table: {
            head: ['QR code type', 'Best for'],
            rows: [
              ['<a href="/url-qr-code/">URL QR Code</a>', 'Share websites, landing pages, digital menus, and online resources.'],
              ['<a href="/text-qr-code-generator/">Text QR Code</a>', 'Encode instructions, reference numbers, notes, or short messages.'],
              ['<a href="/wifi-qr-code-generator/">Wi-Fi QR Code</a>', 'Help guests connect to a wireless network.'],
              ['<a href="/whatsapp-qr-code-generator/">WhatsApp QR Code</a>', 'Open a conversation with a selected phone number.'],
              ['<a href="/google-review-qr-code-generator/">Google Review QR Code</a>', 'Direct customers to a business review page.'],
              ['<a href="/vcard-qr-code-generator/">vCard QR Code</a>', 'Share contact details in a digital business card.'],
              ['<a href="/email-qr-code-generator/">Email QR Code</a>', 'Prepare an email with optional subject and message details.'],
              ['<a href="/sms-qr-code-generator/">SMS QR Code</a>', 'Prepare a text message for a selected recipient.'],
              ['<a href="/qr-code-generator-phone-number/">Phone QR Code</a>', "Open a compatible device's phone dialer."],
              [
                '<a href="/image-to-qr-code/">Image</a>, <a href="/video-to-qr-code/">Video</a>, and <a href="/file-qr-code/">File</a> QR Codes',
                'Provide access to online files through a scannable link.',
              ],
            ],
          },
        },
      ],
    },
    {
      heading: 'Does GenerateQRFast Store My Information?',
      blocks: [
        'Standard QR code generation processes supported information locally in your browser. Optional file, image, and video uploads use a separate encrypted storage service.',
        {
          html: 'These are different processes. Users who choose to upload files should review our <a href="/privacy-policy.html">Privacy Policy</a> to understand storage, access, and removal options.',
        },
      ],
    },
    {
      heading: 'Where Can You Use QR Codes?',
      blocks: [
        'QR codes can be added to:',
        [
          'Business cards',
          'Flyers and posters',
          'Product packaging',
          'Menus',
          'Receipts',
          'Signs',
          'Invitations',
          'Event materials',
          'Brochures',
          'Instruction sheets',
        ],
        'They can also be used in digital documents and presentations.',
      ],
    },
    {
      heading: 'Before You Share or Print a QR Code',
      blocks: [
        'Always scan your completed QR code to confirm that the correct information or destination appears. Use clear contrast, preserve the blank space around the QR pattern, and test the code at its intended display or print size.',
        'Also check the information inside the code, especially website links, phone numbers, email addresses, and Wi-Fi details.',
        'For important business materials, test a physical sample before ordering a large print run.',
        {
          links: [
            { href: '/guides/static-vs-dynamic-qr-codes/', label: 'Static vs Dynamic QR Codes' },
            { href: '/guides/qr-code-security/', label: 'QR Code Security' },
            { href: '/guides/qr-code-printing-guide/', label: 'QR Code Printing Guide' },
          ],
        },
      ],
    },
  ],

  faqs: [
    {
      q: 'What is a QR code generator?',
      a: 'A QR code generator converts information such as a URL, text, phone number, or contact details into a scannable QR code.',
    },
    {
      q: 'Can I create QR codes for free?',
      a: 'Yes. GenerateQRFast provides free tools for creating different types of QR codes.',
    },
    {
      q: 'Which QR code generator should I choose?',
      a: 'Choose the tool based on what you want users to do after scanning, such as open a website, connect to WiFi, call, or message.',
    },
    {
      q: 'Should I test my QR code?',
      a: 'Yes. Always scan the finished code before using it to make sure the correct information or destination opens.',
    },
  ],

  cta: {
    heading: 'Create Your QR Code',
    text: 'Choose the QR code tool you need, enter your information, and generate your code in a few simple steps.',
  },
};
