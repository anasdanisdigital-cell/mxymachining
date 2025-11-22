# MXY Machining - Professional CNC Machining Services Website

A modern, responsive website for MXY Machining, showcasing precision CNC machining services, 3D printing, sheet metal fabrication, and custom manufacturing solutions.

## Features

### Core Functionality
- ✅ **Responsive Design** - Mobile-first approach with breakpoints for all devices
- ✅ **Sticky Navigation** - Header remains visible on scroll
- ✅ **Smooth Scrolling** - Seamless navigation between sections
- ✅ **Active Section Highlighting** - Navigation updates based on scroll position
- ✅ **Mobile Menu** - Slide-in navigation for mobile devices
- ✅ **Quote Request Modal** - Interactive form for instant quotes
- ✅ **Contact Forms** - Validated forms with real-time feedback
- ✅ **Scroll Animations** - Fade-in effects using Intersection Observer
- ✅ **Lazy Loading** - Optimized image loading for performance
- ✅ **Material Tabs** - Interactive tabs for metals and plastics
- ✅ **Back to Top Button** - Quick navigation to top of page
- ✅ **Accessibility Features** - WCAG AA compliant with keyboard navigation

### Sections Included
1. **Header/Navigation** - Logo, menu, and CTA button
2. **Hero Section** - Main headline with trust indicators
3. **Services Grid** - 6 service cards with hover effects
4. **Why Choose Us** - 3 value propositions
5. **Industries Served** - 6 industry cards
6. **Materials Section** - Tabbed interface for metals and plastics
7. **Technical Specs** - Key capabilities highlight
8. **Testimonials** - Customer reviews and ratings
9. **Blog Preview** - Latest insights and articles
10. **Contact Section** - Contact information and form
11. **Footer** - Links, social media, and legal information

## File Structure

```
mxymachining/
├── index.html              # Main HTML file
├── css/
│   ├── styles.css         # Main styles and design system
│   └── responsive.css     # Responsive breakpoints
├── js/
│   ├── main.js           # Navigation, scroll, animations
│   └── form-handler.js   # Form validation and submission
├── images/
│   ├── logo.svg          # Company logo (placeholder)
│   └── icons/            # Additional icons
├── assets/               # Additional resources
└── README.md            # This file
```

## Installation & Setup

### Quick Start

1. **Clone or download** this repository
2. **Open** `index.html` in a web browser
3. That's it! No build process required.

### For Development

If you want to use a local development server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (http-server)
npx http-server -p 8000

# Using PHP
php -S localhost:8000
```

Then visit `http://localhost:8000` in your browser.

## Customization Guide

### 1. Replace Logo

Replace the placeholder logo at `images/logo.svg` with your actual MXY Machining logo.

**Recommended specs:**
- Format: SVG (for scalability)
- Dimensions: 180x50px or similar ratio
- Colors: Match your brand guidelines

### 2. Update Contact Information

Edit the contact section in `index.html`:

```html
<!-- Find and update: -->
<p>No. 1319 ZhongZhen Building<br>
   Changan Town, Dongguan City<br>
   Guangdong Province, China</p>

<p>+86 769 8123 4567</p>
<p>info@mxymachining.com</p>
```

### 3. Configure Form Submission

#### Option A: FormSubmit.co (Recommended - No Backend Required)

1. Open `js/form-handler.js`
2. Update line 15:

```javascript
FORMSUBMIT_URL: 'https://formsubmit.co/YOUR-EMAIL@example.com',
```

3. Replace with your actual email address
4. Forms will be sent to this email automatically

#### Option B: EmailJS (Requires Account)

1. Sign up at [EmailJS.com](https://www.emailjs.com/)
2. Create an email service and template
3. Update configuration in `js/form-handler.js`:

```javascript
EMAILJS_SERVICE_ID: 'your_service_id',
EMAILJS_TEMPLATE_ID: 'your_template_id',
EMAILJS_PUBLIC_KEY: 'your_public_key',
```

4. Uncomment the EmailJS code block in `submitQuoteForm()` function

#### Option C: Custom Backend

If you have your own backend:

1. Create an API endpoint (e.g., `/api/quote`)
2. Update the `submitQuoteForm()` function to call your endpoint
3. Handle form data on your server

### 4. Update Images

Replace placeholder images from Unsplash with your actual photos:

**Hero Section:**
- Background image: Update CSS in `styles.css` line ~400
- Recommended: 1920x1080px, industrial/machining photos

**Blog Posts:**
- Update image sources in `index.html`
- Recommended: 800x600px, WebP format for performance

**Service Cards:**
- Add custom icons to `images/icons/`
- Update icon classes in HTML

### 5. Customize Colors

Edit the CSS variables in `css/styles.css` (lines 13-30):

```css
:root {
  --color-primary: #1e40af;        /* Main brand color */
  --color-secondary: #f97316;      /* Accent color */
  --color-accent: #0ea5e9;         /* Additional accent */
  /* ... more colors ... */
}
```

### 6. Add Google Analytics

Add your tracking code before the closing `</head>` tag in `index.html`:

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### 7. Update Content

**Services:**
- Edit service cards in `index.html` (starting around line 87)
- Update titles, descriptions, and specifications

**Testimonials:**
- Replace placeholder testimonials with real customer reviews
- Update names, companies, and quotes

**Blog Posts:**
- Replace placeholder articles with actual blog content
- Update titles, excerpts, and links

**Materials:**
- Add or remove materials from the tabs
- Customize for your specific capabilities

## Browser Support

This website is tested and supported on:

- ✅ Chrome 90+ (Desktop & Mobile)
- ✅ Firefox 88+ (Desktop & Mobile)
- ✅ Safari 14+ (Desktop & Mobile)
- ✅ Edge 90+
- ✅ Opera 76+

### Legacy Browser Support

The site uses modern JavaScript (ES6+). For older browser support, consider:
- Adding polyfills via [Polyfill.io](https://polyfill.io/)
- Transpiling JavaScript with Babel

## Performance Optimization

### Already Implemented
- ✅ Lazy loading images
- ✅ CSS minification ready
- ✅ Optimized animations
- ✅ Efficient event listeners
- ✅ Debounced scroll handlers

### Additional Optimizations

1. **Minify CSS and JavaScript**

```bash
# Using online tools or build tools
# CSS: cssnano, clean-css
# JS: uglify-js, terser
```

2. **Convert Images to WebP**

```bash
# Using cwebp
cwebp input.jpg -o output.webp -q 80
```

3. **Enable Gzip Compression**

Add to `.htaccess` (Apache):

```apache
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript
</IfModule>
```

4. **Add Caching Headers**

```apache
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpg "access plus 1 year"
  ExpiresByType text/css "access plus 1 month"
  ExpiresByType application/javascript "access plus 1 month"
</IfModule>
```

## Deployment

### Static Hosting (Recommended)

Deploy to any of these platforms:

1. **Netlify** (Free)
   - Drag and drop your folder
   - Automatic HTTPS
   - Custom domain support

2. **Vercel** (Free)
   - Connect GitHub repository
   - Automatic deployments
   - Global CDN

3. **GitHub Pages** (Free)
   - Push to GitHub
   - Enable Pages in settings
   - Access at `username.github.io/repo`

4. **AWS S3 + CloudFront**
   - Upload to S3 bucket
   - Configure static website hosting
   - Add CloudFront for CDN

### Traditional Web Hosting

1. **Upload Files via FTP/SFTP**
   - Connect to your hosting account
   - Upload all files to `public_html` or `www` directory
   - Ensure permissions are set correctly

2. **cPanel File Manager**
   - Log in to cPanel
   - Use File Manager to upload
   - Extract if uploaded as ZIP

## SEO Optimization

### Already Included
- ✅ Semantic HTML5 structure
- ✅ Meta tags (title, description)
- ✅ Alt text for images
- ✅ Proper heading hierarchy
- ✅ Mobile-friendly design

### Additional SEO Steps

1. **Add More Meta Tags**

```html
<meta property="og:title" content="MXY Machining - CNC Services">
<meta property="og:description" content="...">
<meta property="og:image" content="https://yourdomain.com/images/og-image.jpg">
<meta property="og:url" content="https://yourdomain.com">
<meta name="twitter:card" content="summary_large_image">
```

2. **Create sitemap.xml**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://mxymachining.com/</loc>
    <priority>1.0</priority>
  </url>
</urlset>
```

3. **Add robots.txt**

```
User-agent: *
Allow: /
Sitemap: https://mxymachining.com/sitemap.xml
```

4. **Submit to Google Search Console**
   - Verify ownership
   - Submit sitemap
   - Monitor indexing

## Accessibility

This website follows WCAG 2.1 AA standards:

- ✅ Semantic HTML
- ✅ Keyboard navigation
- ✅ Focus indicators
- ✅ ARIA labels
- ✅ Sufficient color contrast
- ✅ Responsive text sizing
- ✅ Skip to main content link
- ✅ Form labels and validation

### Testing Accessibility

Use these tools:
- [WAVE Web Accessibility Evaluation Tool](https://wave.webaim.org/)
- [axe DevTools](https://www.deque.com/axe/devtools/)
- Lighthouse in Chrome DevTools

## Testing Checklist

Before going live, test the following:

### Functionality
- [ ] All navigation links work
- [ ] Mobile menu opens/closes
- [ ] Quote modal opens/closes
- [ ] Forms validate correctly
- [ ] Form submission works
- [ ] Material tabs switch properly
- [ ] Smooth scrolling functions
- [ ] Back to top button appears

### Responsive Design
- [ ] Test on mobile (320px, 375px, 414px)
- [ ] Test on tablet (768px, 1024px)
- [ ] Test on desktop (1280px, 1440px, 1920px)
- [ ] Test in landscape orientation
- [ ] Hamburger menu works on mobile

### Cross-Browser
- [ ] Test in Chrome
- [ ] Test in Firefox
- [ ] Test in Safari
- [ ] Test in Edge
- [ ] Test on iOS Safari
- [ ] Test on Android Chrome

### Performance
- [ ] Images load properly
- [ ] Page loads in < 3 seconds
- [ ] No console errors
- [ ] Animations are smooth
- [ ] Forms submit successfully

### Content
- [ ] All text is spelled correctly
- [ ] Contact information is accurate
- [ ] Links point to correct pages
- [ ] Images have alt text
- [ ] Company information is current

## Troubleshooting

### Forms Not Submitting

1. Check browser console for errors
2. Verify FormSubmit URL is correct
3. Test with a different email service
4. Check network tab in DevTools

### Mobile Menu Not Working

1. Clear browser cache
2. Check JavaScript console for errors
3. Verify main.js is loading
4. Test in different browser

### Images Not Loading

1. Check file paths are correct
2. Verify images exist in `images/` folder
3. Check file permissions
4. Use absolute paths if needed

### Animations Not Running

1. Check if `prefers-reduced-motion` is enabled
2. Verify Intersection Observer support
3. Clear browser cache
4. Check CSS is loading properly

## Support & Maintenance

### Regular Updates

1. **Monthly:**
   - Update blog posts
   - Review testimonials
   - Check form submissions

2. **Quarterly:**
   - Update service offerings
   - Refresh images
   - Review analytics

3. **Annually:**
   - Major content refresh
   - Design updates
   - Performance audit

### Security

1. Keep dependencies updated
2. Monitor form submissions for spam
3. Use HTTPS (SSL certificate)
4. Implement reCAPTCHA if needed

## License

This code is provided for MXY Machining. All rights reserved.

## Credits

- **Fonts:** Inter (Google Fonts)
- **Icons:** Font Awesome 6.4.0
- **Images:** Unsplash (placeholder - replace with actual photos)

## Contact

For technical support or questions about this website:

- **Email:** dev@mxymachining.com
- **Website:** https://mxymachining.com

---

**Version:** 1.0.0
**Last Updated:** November 2024
**Built with:** HTML5, CSS3, Vanilla JavaScript
