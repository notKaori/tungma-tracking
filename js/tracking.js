// Tracking page functionality
document.addEventListener('DOMContentLoaded', function() {
    // Get bill code from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const billCode = urlParams.get('billCode');
    
    // Display bill code and automatically track if present
    const billCodeInput = document.getElementById('billCode');
    
    if (billCodeInput && billCode) {
        billCodeInput.value = billCode;
        // Automatically track the parcel
        trackParcel();
    }
    
    // Print button functionality
    const printBtn = document.querySelector('.print-btn');
    if (printBtn) {
        printBtn.addEventListener('click', function() {
            window.print();
        });
    }
});

// Tracking API interaction + Integration
const API_BASE_URL = "https://management.tungmaexpress.com.my/api/tracking";

function trackParcel() {
    const input = document.getElementById("billCode");
    const loading = document.getElementById("loadingIndicator");
    const resultContainer = document.getElementById("trackingResult");

    // Step 1: Read & preprocess input
    const billCode = input.value.trim();

    // Step 2: Validation (client-side)
    if (!billCode) {
        Swal.fire("Error", "Please enter a bill code.", "error");
        return;
    }

    if (billCode.length < 8 || billCode.length > 30) {
        Swal.fire(
            "Invalid Bill Code",
            "Please check your bill code and try again.",
            "error"
        );
        return;
    }

    // Step 3: Enter loading state
    input.disabled = true;
    if (loading) {
        loading.classList.remove("d-none");
    }
    if (resultContainer) {
        resultContainer.classList.add("d-none");
        resultContainer.innerHTML = "";
    }

    // Step 4: Call API
    fetch(`${API_BASE_URL}/${encodeURIComponent(billCode)}`)
        .then(async response => {
            const contentType = response.headers.get("content-type");

            let responseBody = null;
            if (contentType && contentType.includes("application/json")) {
                responseBody = await response.json();
            }

            if (response.status === 200) {
                return responseBody;
            }

            if (response.status === 404) {
                throw {
                    type: "BUSINESS",
                    message: responseBody?.message || "Bill not found"
                };
            }

            throw {
                type: "SYSTEM",
                message: "Unexpected server error"
            };
        })
        .then(data => {
            // Step 5: Success – render data
            try {
                renderTrackingResult(data.data);
                if (resultContainer) {
                    resultContainer.classList.remove("d-none");
                }
                
                // Show success toast
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Bill code found!',
                    text: 'Tracking information loaded successfully.',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true
                });
            } catch (renderError) {
                console.error('Error rendering tracking data:', renderError);
                throw {
                    type: "SYSTEM",
                    message: "Error displaying tracking information"
                };
            }
        })
        .catch(error => {
            console.error('Tracking error:', error);
            if (error.type === "BUSINESS") {
                // Show not found toast
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'error',
                    title: 'Bill Code Not Found',
                    text: 'The bill code does not exist in our system. Please check and try again.',
                    showConfirmButton: false,
                    timer: 4000,
                    timerProgressBar: true
                });
            } else {
                // Show system error toast
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'error',
                    title: 'Service Unavailable',
                    text: error.message || 'Unable to retrieve tracking details. Please try again later.',
                    showConfirmButton: false,
                    timer: 4000,
                    timerProgressBar: true
                });
            }
        })
        .finally(() => {
            // Step 6: Exit loading state
            input.disabled = false;
            if (loading) {
                loading.classList.add("d-none");
            }
        });
}

// Render tracking result to DOM
function renderTrackingResult(data) {
    const container = document.getElementById("trackingResult");
    if (!container) return;

    // Remember to add the check time data

    container.innerHTML = `
        <div class="col-12">
            <div class="info-card p-3">
                <h6 class="text-muted mb-3">Package Information</h6>
                <div class="info-item">
                    <span class="label">Bill Code:</span>
                    <span class="value">${data.bill_code || '-'}</span>
                </div>
                <div class="info-item">
                    <span class="label">Status:</span>
                    <span class="value">
                        <span class="badge ${getStatusBadgeClass(data.status)}">${data.status || '-'}</span>
                    </span>
                </div>
                <div class="info-item">
                    <span class="label">Delivery Date:</span>
                    <span class="value">${data.delivery_date || '-'}</span>
                </div>
                <div class="info-item">
                    <span class="label">Checked By:</span>
                    <span class="value">${data.checked_by?.name || '-'}</span>
                </div>
            </div>
        </div>
    `;
}

// Helper function to get badge class based on status
function getStatusBadgeClass(status) {
    if (!status) return 'bg-secondary';
    
    const statusLower = status.toLowerCase();
    if (statusLower.includes('delivered')) return 'bg-success';
    if (statusLower.includes('transit') || statusLower.includes('processing')) return 'bg-warning text-dark';
    if (statusLower.includes('cancelled') || statusLower.includes('failed')) return 'bg-danger';
    return 'bg-info';
}