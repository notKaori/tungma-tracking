// Header scroll effect
window.addEventListener('scroll', function () {
    const header = document.querySelector('.home-header');

    if (!header) return;

    const stickThreshold = 100;
    const unstickThreshold = 50;

    document.body.style.transition = 'padding-top 0.4s ease-in-out';

    if (window.scrollY > stickThreshold) {
        if (!header.classList.contains('sticky')) {
            document.body.style.paddingTop = header.offsetHeight + 'px';
            header.classList.add('sticky');
        }
    } else if (window.scrollY < unstickThreshold) {
        if (header.classList.contains('sticky')) {
            document.body.style.paddingTop = '0';
            header.classList.remove('sticky');
        }
    }
});

// Track button functionality - redirect to tracking page
document.addEventListener('DOMContentLoaded', function () {
    const trackButton = document.getElementById('trackButton');
    const billCodeInput = document.getElementById('billCode');

    if (trackButton && billCodeInput) {
        trackButton.addEventListener('click', function () {
            const billCode = billCodeInput.value.trim();

            if (!billCode) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Missing Information',
                    text: 'Please enter a bill code.',
                    confirmButtonColor: '#d6b82e'
                });
                return;
            }

            // Redirect to tracking page with bill code
            window.location.href = `tracking.html?billCode=${encodeURIComponent(billCode)}`;
        });

        // Allow Enter key to submit
        billCodeInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                trackButton.click();
            }
        });
    }

    // Calendar Preview Functionality
    const calendarImage = document.querySelector('.calendar-hero img');
    if (calendarImage) {
        calendarImage.addEventListener('click', function () {
            // Use currentSrc to get the actual image being displayed (mobile or desktop)
            const imageUrl = this.currentSrc || this.src;

            Swal.fire({
                imageUrl: imageUrl,
                imageAlt: 'Tung Ma Express 2026 Calendar',
                width: 'auto',
                padding: '1rem',
                showConfirmButton: false,
                showCloseButton: true,
                backdrop: `rgba(0,0,0,0.8)`,
                customClass: {
                    image: 'img-fluid',
                    popup: 'calendar-preview-popup'
                }
            });
        });
    }
});