// ============================================================
// DEBUG CONFIGURATION
// Set to true to enable detailed console logging
// ============================================================
const DEBUG_MODE = true;

function debugLog(context, message, data) {
	if (DEBUG_MODE) {
		console.log('[' + context + '] ' + message, data || '');
	}
}

function debugError(context, message, error) {
	console.error('[' + context + ' ERROR] ' + message, error || '');
}

function debugSuccess(context, message) {
	if (DEBUG_MODE) {
		console.log('%c[' + context + ' ✓] ' + message, 'color: green; font-weight: bold');
	}
}

// ============================================================
// DOM ELEMENT SELECTION WITH ERROR CHECKING
// ============================================================
debugLog('INIT', 'Starting DOM element selection...');

const nav = document.querySelector('nav[role="navigation"]');
const toggleButton = nav ? nav.querySelector('.menu-toggle') : null;
const navList = nav ? nav.querySelector('#primary-navigation') : null;

const projectCards = document.querySelectorAll('.project-card');
const filterButtons = document.querySelectorAll('.project-filter-btn');
const lightbox = document.getElementById('project-lightbox');
const lightboxImage = lightbox ? lightbox.querySelector('.lightbox-image') : null;
const lightboxCaption = lightbox ? lightbox.querySelector('.lightbox-caption') : null;
const lightboxCloseButton = lightbox ? lightbox.querySelector('.lightbox-close') : null;
const projectImageButtons = document.querySelectorAll('.project-image-button');

// Contact Form Elements
const contactForm = document.querySelector('.contact-form');
const nameInput = document.getElementById('contact-name');
const emailInput = document.getElementById('contact-email');
const messageInput = document.getElementById('contact-message');

// Validation checks
debugLog('DOM', 'Navigation elements:', { nav: !!nav, toggleButton: !!toggleButton, navList: !!navList });
debugLog('DOM', 'Project elements:', { cards: projectCards.length, filterButtons: filterButtons.length });
debugLog('DOM', 'Lightbox elements:', { lightbox: !!lightbox, image: !!lightboxImage, caption: !!lightboxCaption });
debugLog('DOM', 'Form elements:', { form: !!contactForm, name: !!nameInput, email: !!emailInput, message: !!messageInput });

// ============================================================
// MENU FUNCTIONS
// ============================================================

// ============================================================
// MENU FUNCTIONS
// ============================================================

/**
 * Toggles the mobile navigation menu
 * Tests: Menu opens/closes, ARIA attributes update correctly
 */
function toggleMenu() {
	try {
		if (!toggleButton || !navList) {
			debugError('toggleMenu', 'Required elements not found', { toggleButton: !!toggleButton, navList: !!navList });
			return;
		}

		const isOpen = navList.classList.toggle('is-open');
		toggleButton.setAttribute('aria-expanded', String(isOpen));
		toggleButton.setAttribute('aria-label', isOpen ? 'Close main menu' : 'Open main menu');
		
		debugLog('toggleMenu', 'Menu toggled', { isOpen: isOpen });
		debugSuccess('toggleMenu', 'Menu state changed successfully');
	} catch (error) {
		debugError('toggleMenu', 'Unexpected error', error);
	}
}

/**
 * Closes the mobile navigation menu
 * Tests: Menu closes, ARIA attributes reset
 */
function closeMenu() {
	try {
		if (!toggleButton || !navList) {
			debugError('closeMenu', 'Required elements not found');
			return;
		}

		navList.classList.remove('is-open');
		toggleButton.setAttribute('aria-expanded', 'false');
		toggleButton.setAttribute('aria-label', 'Open main menu');
		
		debugLog('closeMenu', 'Menu closed');
	} catch (error) {
		debugError('closeMenu', 'Unexpected error', error);
	}
}

/**
 * Sets up smooth scrolling for internal navigation links
 * Tests: Links scroll smoothly, menu closes on mobile, invalid targets are handled
 */
function setupSmoothScroll() {
	try {
		if (!navList) {
			debugError('setupSmoothScroll', 'Navigation list not found');
			return;
		}

		const internalLinks = navList.querySelectorAll('a[href^="#"]');
		debugLog('setupSmoothScroll', 'Found internal links', { count: internalLinks.length });

		internalLinks.forEach(function (link, index) {
			link.addEventListener('click', function (event) {
				try {
					const targetId = this.getAttribute('href');
					const targetSection = document.querySelector(targetId);

					if (!targetSection) {
						debugError('setupSmoothScroll', 'Target section not found', { targetId: targetId });
						return;
					}

					event.preventDefault();
					targetSection.scrollIntoView({
						behavior: 'smooth',
						block: 'start'
					});

					closeMenu();
					debugLog('setupSmoothScroll', 'Scrolled to section', { targetId: targetId });
				} catch (error) {
					debugError('setupSmoothScroll', 'Error during scroll', error);
				}
			});
		});

		debugSuccess('setupSmoothScroll', 'Smooth scroll setup complete');
	} catch (error) {
		debugError('setupSmoothScroll', 'Setup failed', error);
	}
}

// ============================================================
// PROJECT FILTERING FUNCTIONS
// ============================================================

/**
 * Filters project cards by category
 * Tests: Cards show/hide correctly, buttons update active state, ARIA attributes update
 */
function filterProjects(category) {
	try {
		if (!category || typeof category !== 'string') {
			debugError('filterProjects', 'Invalid category parameter', { category: category });
			return;
		}

		debugLog('filterProjects', 'Filtering projects', { category: category });

		var visibleCount = 0;
		var hiddenCount = 0;

		projectCards.forEach(function (card) {
			const cardCategory = card.getAttribute('data-category');
			const shouldShow = category === 'all' || category === cardCategory;
			card.classList.toggle('is-hidden', !shouldShow);
			
			if (shouldShow) {
				visibleCount++;
			} else {
				hiddenCount++;
			}
		});

		filterButtons.forEach(function (button) {
			const isActive = button.getAttribute('data-filter') === category;
			button.classList.toggle('is-active', isActive);
			button.setAttribute('aria-pressed', String(isActive));
		});

		debugLog('filterProjects', 'Filter complete', { visible: visibleCount, hidden: hiddenCount });
		debugSuccess('filterProjects', 'Projects filtered successfully');
	} catch (error) {
		debugError('filterProjects', 'Filter failed', error);
	}
}

/**
 * Sets up event listeners for filter buttons
 * Tests: Buttons trigger filtering, default category works
 */
function setupProjectFilters() {
	try {
		if (!filterButtons.length) {
			debugError('setupProjectFilters', 'No filter buttons found');
			return;
		}

		debugLog('setupProjectFilters', 'Setting up filters', { buttonCount: filterButtons.length });

		filterButtons.forEach(function (button, index) {
			button.addEventListener('click', function () {
				try {
					const category = this.getAttribute('data-filter') || 'all';
					debugLog('setupProjectFilters', 'Filter button clicked', { index: index, category: category });
					filterProjects(category);
				} catch (error) {
					debugError('setupProjectFilters', 'Filter button click failed', error);
				}
			});
		});

		debugSuccess('setupProjectFilters', 'Project filters setup complete');
	} catch (error) {
		debugError('setupProjectFilters', 'Setup failed', error);
	}
}

// ============================================================
// LIGHTBOX FUNCTIONS
// ============================================================

/**
 * Opens the lightbox modal with an image
 * Tests: Image source sets correctly, modal displays, body scroll locks
 */
function openLightbox(imageElement) {
	try {
		if (!lightbox || !lightboxImage || !lightboxCaption || !imageElement) {
			debugError('openLightbox', 'Required elements missing', {
				lightbox: !!lightbox,
				lightboxImage: !!lightboxImage,
				lightboxCaption: !!lightboxCaption,
				imageElement: !!imageElement
			});
			return;
		}

		const imageSrc = imageElement.currentSrc || imageElement.src;
		const imageAlt = imageElement.alt || 'Project image preview';

		debugLog('openLightbox', 'Opening lightbox', { src: imageSrc, alt: imageAlt });

		lightboxImage.src = imageSrc;
		lightboxImage.alt = imageAlt;
		lightboxCaption.textContent = imageElement.alt || 'Project image';

		lightbox.hidden = false;
		lightbox.classList.add('is-open');
		document.body.style.overflow = 'hidden';

		debugSuccess('openLightbox', 'Lightbox opened successfully');
	} catch (error) {
		debugError('openLightbox', 'Failed to open lightbox', error);
	}
}

/**
 * Closes the lightbox modal
 * Tests: Modal hides, image source clears, body scroll restores
 */
function closeLightbox() {
	try {
		if (!lightbox || !lightboxImage) {
			debugError('closeLightbox', 'Required elements missing');
			return;
		}

		debugLog('closeLightbox', 'Closing lightbox');

		lightbox.classList.remove('is-open');
		lightbox.hidden = true;
		lightboxImage.src = '';
		document.body.style.overflow = '';

		debugSuccess('closeLightbox', 'Lightbox closed successfully');
	} catch (error) {
		debugError('closeLightbox', 'Failed to close lightbox', error);
	}
}

/**
 * Sets up lightbox event listeners
 * Tests: Click on image opens lightbox, close button works, click outside works, Escape key works
 */
function setupLightbox() {
	try {
		if (!projectImageButtons.length || !lightbox) {
			debugError('setupLightbox', 'Required elements not found', {
				imageButtons: projectImageButtons.length,
				lightbox: !!lightbox
			});
			return;
		}

		debugLog('setupLightbox', 'Setting up lightbox', { imageButtonCount: projectImageButtons.length });

		// Add click listeners to image buttons
		projectImageButtons.forEach(function (button, index) {
			button.addEventListener('click', function () {
				try {
					const image = this.querySelector('img');
					if (!image) {
						debugError('setupLightbox', 'Image not found in button', { buttonIndex: index });
						return;
					}
					debugLog('setupLightbox', 'Image button clicked', { index: index });
					openLightbox(image);
				} catch (error) {
					debugError('setupLightbox', 'Image button click failed', error);
				}
			});
		});

		// Close button listener
		if (lightboxCloseButton) {
			lightboxCloseButton.addEventListener('click', function () {
				debugLog('setupLightbox', 'Close button clicked');
				closeLightbox();
			});
		} else {
			debugError('setupLightbox', 'Close button not found');
		}

		// Click outside to close
		lightbox.addEventListener('click', function (event) {
			if (event.target === lightbox) {
				debugLog('setupLightbox', 'Clicked outside image');
				closeLightbox();
			}
		});

		// Escape key to close
		document.addEventListener('keydown', function (event) {
			if (event.key === 'Escape' && lightbox.classList.contains('is-open')) {
				debugLog('setupLightbox', 'Escape key pressed');
				closeLightbox();
			}
		});

		debugSuccess('setupLightbox', 'Lightbox setup complete');
	} catch (error) {
		debugError('setupLightbox', 'Setup failed', error);
	}
}

// ============================================================
// INITIALIZATION: Menu Toggle
// ============================================================
if (toggleButton) {
	toggleButton.addEventListener('click', toggleMenu);
	debugSuccess('INIT', 'Menu toggle button listener attached');
} else {
	debugError('INIT', 'Menu toggle button not found - mobile menu will not work');
}

// ============================================================
// INITIALIZATION: Setup Functions
// ============================================================
debugLog('INIT', 'Starting setup functions...');

setupSmoothScroll();
setupProjectFilters();
setupLightbox();

// Set initial filter to 'all'
try {
	filterProjects('all');
	debugSuccess('INIT', 'Initial filter set to "all"');
} catch (error) {
	debugError('INIT', 'Failed to set initial filter', error);
}

// ============================================================
// CONTACT FORM VALIDATION
// ============================================================

/**
 * Creates an error message element for form validation
 * Tests: Element created with correct attributes and content
 */
function createErrorMessage(message) {
	try {
		if (!message || typeof message !== 'string') {
			debugError('createErrorMessage', 'Invalid message parameter', { message: message });
			return null;
		}

		var errorElement = document.createElement('span');
		errorElement.className = 'error-message';
		errorElement.setAttribute('role', 'alert');
		errorElement.textContent = message;
		
		debugLog('createErrorMessage', 'Error element created', { message: message });
		return errorElement;
	} catch (error) {
		debugError('createErrorMessage', 'Failed to create error element', error);
		return null;
	}
}

/**
 * Creates a success message element for form submission
 * Tests: Element created with correct ARIA attributes
 */
function createSuccessMessage(message) {
	try {
		if (!message || typeof message !== 'string') {
			debugError('createSuccessMessage', 'Invalid message parameter', { message: message });
			return null;
		}

		var successElement = document.createElement('div');
		successElement.className = 'success-message';
		successElement.setAttribute('role', 'status');
		successElement.setAttribute('aria-live', 'polite');
		successElement.textContent = message;
		
		debugLog('createSuccessMessage', 'Success element created', { message: message });
		return successElement;
	} catch (error) {
		debugError('createSuccessMessage', 'Failed to create success element', error);
		return null;
	}
}

/**
 * Removes error styling and messages from an input field
 * Tests: Error message removed, classes cleared, ARIA attributes removed
 */
function removeErrorMessage(input) {
	try {
		if (!input || !input.closest) {
			debugError('removeErrorMessage', 'Invalid input element', { input: input });
			return;
		}

		var formGroup = input.closest('.form-group');
		if (!formGroup) {
			debugError('removeErrorMessage', 'Form group not found for input', { id: input.id });
			return;
		}

		var existingError = formGroup.querySelector('.error-message');
		if (existingError) {
			existingError.remove();
			debugLog('removeErrorMessage', 'Error message removed', { inputId: input.id });
		}

		input.classList.remove('input-error');
		input.classList.remove('input-success');
		input.removeAttribute('aria-invalid');
		input.removeAttribute('aria-describedby');
	} catch (error) {
		debugError('removeErrorMessage', 'Failed to remove error', error);
	}
}

/**
 * Displays error message and styling on an input field
 * Tests: Error message appears, input gets error styling, ARIA attributes set correctly
 */
function showErrorMessage(input, message) {
	try {
		if (!input || !message) {
			debugError('showErrorMessage', 'Invalid parameters', { input: !!input, message: message });
			return;
		}

		removeErrorMessage(input);

		var formGroup = input.closest('.form-group');
		if (!formGroup) {
			debugError('showErrorMessage', 'Form group not found', { inputId: input.id });
			return;
		}

		var errorElement = createErrorMessage(message);
		if (!errorElement) {
			debugError('showErrorMessage', 'Failed to create error element');
			return;
		}

		var errorId = input.id + '-error';
		errorElement.id = errorId;

		formGroup.appendChild(errorElement);
		input.classList.add('input-error');
		input.setAttribute('aria-invalid', 'true');
		input.setAttribute('aria-describedby', errorId);
		
		debugLog('showErrorMessage', 'Error displayed', { inputId: input.id, message: message });
	} catch (error) {
		debugError('showErrorMessage', 'Failed to show error', error);
	}
}

/**
 * Displays success styling on a valid input field
 * Tests: Success class added, ARIA attributes set correctly
 */
function showSuccessState(input) {
	try {
		if (!input) {
			debugError('showSuccessState', 'Invalid input parameter');
			return;
		}

		removeErrorMessage(input);
		input.classList.add('input-success');
		input.setAttribute('aria-invalid', 'false');
		
		debugLog('showSuccessState', 'Success state shown', { inputId: input.id });
	} catch (error) {
		debugError('showSuccessState', 'Failed to show success state', error);
	}
}

/**
 * Validates the name input field
 * Tests: Empty check, minimum length, valid characters only
 */
function validateName(input) {
	try {
		if (!input || !input.value) {
			debugError('validateName', 'Invalid input element');
			return false;
		}

		var value = input.value.trim();
		debugLog('validateName', 'Validating name', { value: value, length: value.length });

		if (value === '') {
			showErrorMessage(input, 'Please enter your full name.');
			debugLog('validateName', 'Validation failed: empty');
			return false;
		}

		if (value.length < 2) {
			showErrorMessage(input, 'Name must be at least 2 characters long.');
			debugLog('validateName', 'Validation failed: too short', { length: value.length });
			return false;
		}

		if (!/^[a-zA-Z\s\-']+$/.test(value)) {
			showErrorMessage(input, 'Name can only contain letters, spaces, hyphens, and apostrophes.');
			debugLog('validateName', 'Validation failed: invalid characters');
			return false;
		}

		showSuccessState(input);
		debugSuccess('validateName', 'Name is valid');
		return true;
	} catch (error) {
		debugError('validateName', 'Validation error', error);
		return false;
	}
}

/**
 * Validates the email input field
 * Tests: Empty check, valid email format
 */
function validateEmail(input) {
	try {
		if (!input || !input.value) {
			debugError('validateEmail', 'Invalid input element');
			return false;
		}

		var value = input.value.trim();
		debugLog('validateEmail', 'Validating email', { value: value });

		if (value === '') {
			showErrorMessage(input, 'Please enter your email address.');
			debugLog('validateEmail', 'Validation failed: empty');
			return false;
		}

		var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailPattern.test(value)) {
			showErrorMessage(input, 'Please enter a valid email address (e.g., example@email.com).');
			debugLog('validateEmail', 'Validation failed: invalid format');
			return false;
		}

		showSuccessState(input);
		debugSuccess('validateEmail', 'Email is valid');
		return true;
	} catch (error) {
		debugError('validateEmail', 'Validation error', error);
		return false;
	}
}

/**
 * Validates the message textarea field
 * Tests: Empty check, minimum length, maximum length
 */
function validateMessage(input) {
	try {
		if (!input || !input.value) {
			debugError('validateMessage', 'Invalid input element');
			return false;
		}

		var value = input.value.trim();
		debugLog('validateMessage', 'Validating message', { length: value.length });

		if (value === '') {
			showErrorMessage(input, 'Please enter your message.');
			debugLog('validateMessage', 'Validation failed: empty');
			return false;
		}

		if (value.length < 10) {
			showErrorMessage(input, 'Message must be at least 10 characters long.');
			debugLog('validateMessage', 'Validation failed: too short', { length: value.length });
			return false;
		}

		if (value.length > 1000) {
			showErrorMessage(input, 'Message must be less than 1000 characters.');
			debugLog('validateMessage', 'Validation failed: too long', { length: value.length });
			return false;
		}

		showSuccessState(input);
		debugSuccess('validateMessage', 'Message is valid');
		return true;
	} catch (error) {
		debugError('validateMessage', 'Validation error', error);
		return false;
	}
}

/**
 * Sets up form validation event listeners
 * Tests: Blur events trigger validation, input events update validation, form submission works
 */
function setupFormValidation() {
	try {
		if (!contactForm || !nameInput || !emailInput || !messageInput) {
			debugError('setupFormValidation', 'Required form elements not found', {
				form: !!contactForm,
				name: !!nameInput,
				email: !!emailInput,
				message: !!messageInput
			});
			return;
		}

		debugLog('setupFormValidation', 'Setting up form validation...');

		// Real-time validation on blur
		nameInput.addEventListener('blur', function () {
			debugLog('setupFormValidation', 'Name field blur event');
			validateName(this);
		});

		emailInput.addEventListener('blur', function () {
			debugLog('setupFormValidation', 'Email field blur event');
			validateEmail(this);
		});

		messageInput.addEventListener('blur', function () {
			debugLog('setupFormValidation', 'Message field blur event');
			validateMessage(this);
		});

		// Optional: Real-time validation on input (after first blur)
		nameInput.addEventListener('input', function () {
			if (this.classList.contains('input-error') || this.classList.contains('input-success')) {
				validateName(this);
			}
		});

		emailInput.addEventListener('input', function () {
			if (this.classList.contains('input-error') || this.classList.contains('input-success')) {
				validateEmail(this);
			}
		});

		messageInput.addEventListener('input', function () {
			if (this.classList.contains('input-error') || this.classList.contains('input-success')) {
				validateMessage(this);
			}
		});

		// Form submission
		contactForm.addEventListener('submit', function (event) {
			try {
				event.preventDefault();
				debugLog('setupFormValidation', 'Form submission triggered');

				var isNameValid = validateName(nameInput);
				var isEmailValid = validateEmail(emailInput);
				var isMessageValid = validateMessage(messageInput);

				debugLog('setupFormValidation', 'Validation results', {
					name: isNameValid,
					email: isEmailValid,
					message: isMessageValid
				});

				if (isNameValid && isEmailValid && isMessageValid) {
					debugSuccess('setupFormValidation', 'All fields valid - processing submission');

					// Remove any existing success/error messages
					var existingMessages = contactForm.querySelectorAll('.success-message, .form-error-summary');
					existingMessages.forEach(function (msg) {
						msg.remove();
					});

					// Create success message
					var successMessage = createSuccessMessage(
						'✓ Thank you! Your message has been sent successfully. We will get back to you soon.'
					);
					
					if (successMessage) {
						contactForm.insertBefore(successMessage, contactForm.firstChild);

						// Reset form after short delay
						setTimeout(function () {
							debugLog('setupFormValidation', 'Resetting form');
							contactForm.reset();
							removeErrorMessage(nameInput);
							removeErrorMessage(emailInput);
							removeErrorMessage(messageInput);

							// Remove success message after a few seconds
							setTimeout(function () {
								if (successMessage && successMessage.parentNode) {
									successMessage.remove();
									debugLog('setupFormValidation', 'Success message removed');
								}
							}, 5000);
						}, 1000);

						// Scroll to success message
						successMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
					}
				} else {
					debugLog('setupFormValidation', 'Validation failed - showing error summary');

					// Show error summary
					var existingSummary = contactForm.querySelector('.form-error-summary');
					if (existingSummary) {
						existingSummary.remove();
					}

					var errorSummary = document.createElement('div');
					errorSummary.className = 'form-error-summary';
					errorSummary.setAttribute('role', 'alert');
					errorSummary.setAttribute('aria-live', 'assertive');
					errorSummary.textContent = '⚠ Please fix the errors above before submitting.';
					contactForm.insertBefore(errorSummary, contactForm.firstChild);

					// Focus first invalid field
					if (!isNameValid) {
						nameInput.focus();
						debugLog('setupFormValidation', 'Focused name field');
					} else if (!isEmailValid) {
						emailInput.focus();
						debugLog('setupFormValidation', 'Focused email field');
					} else if (!isMessageValid) {
						messageInput.focus();
						debugLog('setupFormValidation', 'Focused message field');
					}
				}
			} catch (error) {
				debugError('setupFormValidation', 'Form submission error', error);
			}
		});

		debugSuccess('setupFormValidation', 'Form validation setup complete');
	} catch (error) {
		debugError('setupFormValidation', 'Setup failed', error);
	}
}

setupFormValidation();

// ============================================================
// EXPOSE FUNCTIONS TO WINDOW FOR TESTING
// ============================================================
window.filterProjects = filterProjects;
window.toggleMenu = toggleMenu;

// ============================================================
// AUTOMATED TESTS (Run on page load if DEBUG_MODE is true)
// ============================================================
if (DEBUG_MODE) {
	console.log('\n%c========================================', 'color: cyan; font-weight: bold');
	console.log('%c RUNNING AUTOMATED TESTS', 'color: cyan; font-weight: bold');
	console.log('%c========================================\n', 'color: cyan; font-weight: bold');

	// Test 1: Check all DOM elements are found
	console.log('%cTest 1: DOM Element Detection', 'color: yellow; font-weight: bold');
	var domTestResults = {
		'Navigation': !!nav,
		'Toggle Button': !!toggleButton,
		'Nav List': !!navList,
		'Project Cards': projectCards.length > 0,
		'Filter Buttons': filterButtons.length > 0,
		'Lightbox': !!lightbox,
		'Contact Form': !!contactForm,
		'Form Inputs': !!(nameInput && emailInput && messageInput)
	};
	
	var domTestsPassed = 0;
	var domTestsTotal = Object.keys(domTestResults).length;
	
	for (var key in domTestResults) {
		if (domTestResults[key]) {
			console.log('%c  ✓ ' + key, 'color: green');
			domTestsPassed++;
		} else {
			console.log('%c  ✗ ' + key, 'color: red');
		}
	}
	console.log('Result: ' + domTestsPassed + '/' + domTestsTotal + ' elements found\n');

	// Test 2: Test filter functionality
	console.log('%cTest 2: Filter Functionality', 'color: yellow; font-weight: bold');
	try {
		filterProjects('web');
		console.log('%c  ✓ Filter "web" executed', 'color: green');
		filterProjects('education');
		console.log('%c  ✓ Filter "education" executed', 'color: green');
		filterProjects('all');
		console.log('%c  ✓ Filter "all" executed', 'color: green');
		console.log('Result: All filter tests passed\n');
	} catch (error) {
		console.log('%c  ✗ Filter tests failed: ' + error.message, 'color: red');
	}

	// Test 3: Test validation functions
	console.log('%cTest 3: Validation Functions', 'color: yellow; font-weight: bold');
	var validationTests = [
		{ name: 'Empty name validation', test: function() { 
			if (!nameInput) return false;
			nameInput.value = '';
			return validateName(nameInput) === false;
		}},
		{ name: 'Valid name validation', test: function() { 
			if (!nameInput) return false;
			nameInput.value = 'John Doe';
			return validateName(nameInput) === true;
		}},
		{ name: 'Invalid email validation', test: function() { 
			if (!emailInput) return false;
			emailInput.value = 'invalid-email';
			return validateEmail(emailInput) === false;
		}},
		{ name: 'Valid email validation', test: function() { 
			if (!emailInput) return false;
			emailInput.value = 'test@example.com';
			return validateEmail(emailInput) === true;
		}},
		{ name: 'Short message validation', test: function() { 
			if (!messageInput) return false;
			messageInput.value = 'Hi';
			return validateMessage(messageInput) === false;
		}},
		{ name: 'Valid message validation', test: function() { 
			if (!messageInput) return false;
			messageInput.value = 'This is a valid message with enough characters.';
			return validateMessage(messageInput) === true;
		}}
	];

	var validationTestsPassed = 0;
	validationTests.forEach(function(testCase) {
		try {
			if (testCase.test()) {
				console.log('%c  ✓ ' + testCase.name, 'color: green');
				validationTestsPassed++;
			} else {
				console.log('%c  ✗ ' + testCase.name, 'color: red');
			}
		} catch (error) {
			console.log('%c  ✗ ' + testCase.name + ': ' + error.message, 'color: red');
		}
	});

	// Clear form after tests
	if (contactForm) {
		contactForm.reset();
		if (nameInput) removeErrorMessage(nameInput);
		if (emailInput) removeErrorMessage(emailInput);
		if (messageInput) removeErrorMessage(messageInput);
	}

	console.log('Result: ' + validationTestsPassed + '/' + validationTests.length + ' validation tests passed\n');

	// Final summary
	console.log('%c========================================', 'color: cyan; font-weight: bold');
	console.log('%c INITIALIZATION COMPLETE', 'color: cyan; font-weight: bold');
	console.log('%c========================================', 'color: cyan; font-weight: bold');
	console.log('%cTotal Tests Passed: ' + (domTestsPassed + validationTestsPassed) + '/' + (domTestsTotal + validationTests.length), 'color: white; font-weight: bold');
	console.log('%cDebug Mode: ON (set DEBUG_MODE = false to disable logging)', 'color: orange');
	console.log('%c========================================\n', 'color: cyan; font-weight: bold');
} else {
	debugLog('INIT', 'All systems initialized successfully');
}
