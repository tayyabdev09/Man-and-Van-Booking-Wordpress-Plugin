$(function () {
    $("#wizard").steps({
    headerTag: "h4",
    bodyTag: "section",
    transitionEffect: "fade",
    enableAllSteps: true,
    transitionEffectSpeed: 500,
    onStepChanging: function (event, currentIndex, newIndex) {
        
        var isValid = true;
        $("#wizard section:eq(" + currentIndex + ") .error-message").remove();
        $("#wizard section:eq(" + currentIndex + ") .form-control[required], #wizard section:eq(" + currentIndex + ") .form-check-input[required]").each(function () {

            // Check for checkboxes
            if ($(this).attr("type") === "checkbox" && $(this).hasClass("form-check-input") && $(this).is(":visible")) {
                if (!$(this).prop("checked")) {
                    isValid = false;
                    $(this).after('<span class="error-message" style="color: red;">This field is required!</span>');
                }
            }
            // Check for other input types (e.g., text, select, etc.)
            else if ($(this).attr("type") !== "checkbox" && $(this).is(":visible") && $(this).val().trim() === "") {
                isValid = false;
                $(this).after('<span class="error-message" style="color: red;">This field is required!</span>');
            }
        });


        if (!isValid) return false;

        $('.steps ul').removeClass('step-1 step-2 step-3 step-4 step-5 step-6 step-7');
        $('.steps ul').addClass('step-' + (newIndex + 1));

        if (newIndex === 6) {
            $('.actions ul').addClass('step-last');
        } else {
            $('.actions ul').removeClass('step-last');
        }

        var stepData = {};
        $("#wizard section:eq(" + currentIndex + ") .form-control, #dynamic-options .form-control, #wizard input[type='radio']:checked, #wizard input[type='checkbox']:checked").each(function () {
            var fieldName = $(this).attr("name");
            var fieldValue = $(this).val();
            if (fieldName) {
                stepData[fieldName] = fieldValue;
            }
        });

        stepData["no-of-miles"] = $("#no-of-miles").val();
        stepData["estimated-time"] = $("#estimated-time").val();

        $("#wizard input[type='checkbox']").each(function () {
            var fieldName = $(this).attr("name");
            var fieldValue = $(this).is(":checked") ? "true" : "false"; 
            if (fieldName) {
                stepData[fieldName] = fieldValue;
            }
        });

        $.ajax({
            url: manAndVanAjax.ajaxUrl,
            type: 'POST',
            data: {
                action: 'save_step_data',
                step: currentIndex + 1,
                data: stepData,
                nonce: manAndVanAjax.nonce
            },
            success: function (response) {
                if (response.success && response.data) {
                    // Check if the current step is NOT Step 6 (zero-based index)
                    if (currentIndex !== 5) {  
                        let formattedHTML = '<table class="formatted-table">';
                        formattedHTML += '<thead><tr><th>Field</th><th>Value</th></tr></thead><tbody>';
            
                        $.each(response.data, function(key, value) {
                            formattedHTML += `<tr><td>${key.replace(/-/g, ' ')}</td><td>${value}</td></tr>`;
                        });
            
                        formattedHTML += '</tbody></table>';
            
                        // Show GIF
                        // let gifPath = '/wp-content/plugins/man-and-van-booking/assets/images/calculating-prices.gif';
                        // $('#allSubmittedData').html('<img src="' + gifPath + '" class="gif-active" alt="Calculating Prices..." style="display: block; margin: 0 auto;">');
            
                        // console.log("we are here");
            
                    } else if (currentIndex === 5) {
                       
                    }
                } else {
                    $('#allSubmittedData').html('<p>No data returned from server.</p>');
                }
            },
            error: function (xhr, status, error) {
                // console.error('Error saving step data: ', error);
            }
        });

        return true;
    },
    onStepChanged: function (event, currentIndex, priorIndex) {
        $('.wizard > .steps li').removeClass('checked');
        $('.wizard > .steps li:lt(' + (currentIndex + 1) + ')').addClass('checked');

        let nextButton = $(".actions a[href$='#next']");
        
        
        if (currentIndex === 5) { // Step 6 (zero-based index)
            toggleSubmitButton(); // Call function to check checkboxes
        }
        
        

        let thenextButton = $('a[role="menuitem"][href="#finish"]'); // Select the button
        if (currentIndex === 5) { 
            thenextButton.text("Make Payment").attr("id", "submitFinalStep");
        
            // Hide the <pre> inside #allSubmittedData
            $("#allSubmittedData pre").hide();

        } else {
            thenextButton.text("Next").removeAttr("id");
        }
        
            },
            labels: {
                finish: "Make Payment",
                next: "Next",
                previous: "Previous"
            }
    });

    // Change text on button click
    $(document).on('click', '#submitFinalStep', function () {
        setTimeout(function () {
            button.text("Make Payment"); // Change to "Make Payment" after 2 seconds
        }, 2000);
    });

    // Function to enable/disable the submit button
    function toggleSubmitButton() {
        let allChecked = $("#extra-time-charge, #terms-and-conditions, #additional-charges").length === 
                         $("#extra-time-charge:checked, #terms-and-conditions:checked, #additional-charges:checked").length;
        $(".actions a[href$='#finish']").toggleClass("disabled", !allChecked);
    }

    // Event listener for checkbox changes
    $("#extra-time-charge, #terms-and-conditions, #additional-charges").on("change", toggleSubmitButton);

    // Set the minimum date for pickup
    $("#pickup-date").attr('min', new Date().toISOString().split('T')[0]);

});


    function submitManAndVanForm() {
        var formData = {};
    
        // $('#wizard .form-control, #dynamic-options .form-control').each(function () {
            $('#wizard .form-control, #dynamic-options .form-control, #your-name, #your-email, #your-phone, #your-message').each(function () {
            var fieldName = $(this).attr("name");
            var fieldValue = $(this).val();
            if (fieldName) {
                formData[fieldName] = fieldValue;
            }
        });
    
        // Collect additional form data
        formData["extra-time-charge"] = $("#extra-time-charge").is(":checked") ? "true" : "false";
        formData["terms-and-conditions"] = $("#terms-and-conditions").is(":checked") ? "true" : "false";
        formData["additional-charges"] = $("#additional-charges").is(":checked") ? "true" : "false";
        formData["no-of-miles"] = $("#no-of-miles").val();
        formData["estimated-time"] = $("#estimated-time").val();
        formData["help-needed"] = $('input[name="help-needed"]:checked').val();
        formData["van-option"] = $("input[name='van-option']:checked").val();
    
        // Fetch pricing data from backend
        $.ajax({
            url: manAndVanAjax.ajaxUrl,
            type: 'POST',
            data: {
                action: 'get_van_pricing',
                nonce: manAndVanAjax.nonce
            },
            success: function (response) {
                if (response.success) {
                    var pricing = response.data;
                    var totalPrice = calculate_price(formData, pricing);
    
                    if (isNaN(totalPrice)) {
                        console.error("Calculated total price is not a valid number.");
                        return;
                    }
    
                    // Display price breakdown
                    displayPriceBreakdown(formData, pricing);
                    // Prepare formatted data for display
                    let formattedData = "";
                    let distanceMiles = formData['no-of-miles'] || "N/A";
                    let distanceTime = formData['estimated-time'] || "N/A";
                    let name = formData['your-name'] || "N/A";
                    let email = formData['your-email'] || "N/A";
                    let phone = formData['your-phone'] || "N/A";
                    let message = formData['your-message'] || "N/A";
                    let pickupLocation = formData['pickup-location'] || "N/A";
                    let destinationLocation = formData['destination-location'] || "N/A";
                    let pickupDate = formData['pickup-date'] || "N/A";
                    let pickupTime = formData['pickup-time'] || "N/A";
                    let propertyType = formData['apartment-type'] || "N/A";
                    let pickupFloor = formData['pickup-floor'] == "0" ? "Ground Floor" : formData['pickup-floor'];
                    let destinationFloor = formData['destination-floor'] == "0" ? "Ground Floor" : formData['destination-floor'];
                    let liftAvailable = formData['lift-available'] || "N/A";
                    let rideInVan = formData['ride-in-van'] || "N/A";
    
                    // Function to parse time
                    function parseTime(timeString) {
                        let hours = 0, minutes = 0;
                        if (timeString.includes("hrs")) {
                            const parts = timeString.split(" ");
                            hours = parseInt(parts[0]);
                            minutes = parts.length > 2 ? parseInt(parts[2]) : 0;
                        } else if (timeString.includes(":")) {
                            const timeParts = timeString.split(":");
                            hours = parseInt(timeParts[0]);
                            minutes = parseInt(timeParts[1]);
                        }
                        return { hours, minutes };
                    }
    
                    // Parse times
                    let loadingTime = formData['loading-time'] || "N/A";
                    let unloadingTime = formData['loading-time'] || "N/A"; // Assuming you have a different key for unloading
                    // document.getElementById("estimatedTravelTime").innerText = distanceTime;
                    let loading = parseTime(loadingTime);
                    let unloading = parseTime(unloadingTime);
                    let distance = parseTime(distanceTime);
                    let totalHours = loading.hours + unloading.hours + distance.hours;
                    let totalMinutes = loading.minutes + unloading.minutes + distance.minutes;
                    if (totalMinutes >= 60) {
                        totalHours += Math.floor(totalMinutes / 60);
                        totalMinutes = totalMinutes % 60;
                    }
    
                    let helpNeeded = formData['help-needed'] || "N/A";
                    let vanTypes = formData['van-option'] || "N/A";
    
                    // Mapping values
                    const helpMapping = {
                        "0-help": "Will Do It Myself",
                        "1-person": "Driver's help required",
                        "2-people": "I Need 2 Person"
                    };
    
                    const vanMapping = {
                        "luton": "Luton Van",
                        "lwb": "Long Van",
                        "mwb": "Medium Van"
                    };
    
                    helpNeeded = helpMapping[helpNeeded] || helpNeeded;
                    vanTypes = vanMapping[vanTypes] || vanTypes;
    
                    let stop1 = formData['stop-1'] || "";
                    let stop2 = formData['stop-2'] || "";
                    let stop3 = formData['stop-3'] || "";
                    let stop4 = formData['stop-4'] || "";
    
                    // Construct formatted output
                    formattedData += `<strong>Your name:</strong> ${name}<br>`;
                    formattedData += `<strong>Your email:</strong> ${email}<br>`;
                    formattedData += `<strong>Your phone:</strong> ${phone}<br>`;
                    formattedData += `<strong>Your message:</strong> ${message}<br><br>`;
                    formattedData += `<strong>Pickup location:</strong> ${pickupLocation}<br>`;
                    formattedData += `<strong>Destination location:</strong> ${destinationLocation}<br>`;
    
                    if (stop1) formattedData += `<strong>Stop 1 name:</strong> ${stop1}<br>`;
                    if (stop2) formattedData += `<strong>Stop 2 name:</strong> ${stop2}<br>`;
                    if (stop3) formattedData += `<strong>Stop 3 name:</strong> ${stop3}<br>`;
                    if (stop4) formattedData += `<strong>Stop 4 name:</strong> ${stop4}<br>`;
    
                    formattedData += `<strong>Distance in miles:</strong> ${distanceMiles}<br>`;
                    // formattedData += `<strong>Distance in time:</strong> ${distanceTime}<br><br>`;
                    formattedData += `<strong>Van Type:</strong> ${vanTypes}<br>`;
                    formattedData += `<strong>Pickup date:</strong> ${pickupDate}<br>`;
                    formattedData += `<strong>Pickup time:</strong> ${pickupTime}<br>`;
                    // formattedData += `<strong>Property Type:</strong> ${propertyType}<br>`;
                    formattedData += `<strong>Pickup floor:</strong> ${pickupFloor}<br>`;
                    formattedData += `<strong>Destination floor:</strong> ${destinationFloor}<br>`;
                    formattedData += `<strong>Lift available:</strong> ${liftAvailable}<br>`;
                    formattedData += `<strong>Ride in van:</strong> ${rideInVan}<br>`;
                    formattedData += `<strong>Any helping hand needed:</strong> ${helpNeeded}<br>`;
                    formattedData += `<strong>Total Job time:</strong> ${totalHours} hrs ${totalMinutes} mins<br>`;
                    formattedData += `<strong>If there are additional stairs on the day to those booked, these will be charged at £20 Per Floor/Per Hour</strong>`;
    
                    // Update the HTML
                    $("#allSubmittedData").html(formattedData);
    
                    // Save data to CPT
                    saveDataToCPT(formData);
                    sendEmailWithPrice(formData);
                } else {
                    alert('Failed to retrieve pricing data: ' + response.data);
                }
            },
            error: function (xhr, status, error) {
                console.error('Error fetching pricing data: ', error);
            }
        });
    }

    function calculate_price(formData, pricing) {
        let total = 0;
    
        // Pickup floor cost
        const floorPickup = parseInt(formData['pickup-floor'] || 0);
        const floorPickupPrice = pricing.floor_pickup || 0;
        total += floorPickup * floorPickupPrice;
        // console.log(`Pickup Floor: ${floorPickup}, Floor Pickup Price: ${floorPickupPrice}, Total after pickup-floor: ${total}`);
    
        // Destination floor cost
        const floorDropoff = parseInt(formData['destination-floor'] || 0);
        const floorDropoffPrice = pricing.floor_dropoff || 0;
            total += floorDropoff * floorDropoffPrice;
    
        const estimatedTime = $("#estimated-time").val();  // For example: "10 hrs 18 mins" or "5 hrs 30 mins"
        // Regular expression to extract hours and minutes from the string (e.g., "10 hrs 18 mins")
        const timePattern = /(\d+)\s*hrs\s*(\d+)\s*mins/;
        const matches = estimatedTime.match(timePattern);
        
        
        let totalHours = 0;
        
        if (matches) {
            // Extract hours and minutes from the match
            const hours = parseInt(matches[1], 10);
            const minutes = parseInt(matches[2], 10);

            if (hours === 0 && minutes < 60) {
                totalHours = 1;
            } else if (hours === 1 && minutes > 0) {
                totalHours = 2; 
            } else {

                const fractionalHours = minutes / 60;
                totalHours = hours + fractionalHours;
            }
            
            console.log(`Total time in hours: ${totalHours.toFixed(2)} hours`);
        } else {
            console.log("Invalid time format. Ensure it's in the format 'X hrs Y mins'.");
        }
    
        // Calculate lift discount on pickup and destination floors first (if applicable)
        if (formData['lift-available'] === 'yes') {
            const liftDiscount = pricing.lift_discount || 0;
            const floorsTotal = (floorPickup * floorPickupPrice) + (floorDropoff * floorDropoffPrice);
            const discountedFloorTotal = floorsTotal * (1 - liftDiscount / 100);
            total -= floorsTotal - discountedFloorTotal;  // Subtract the original cost and add the discounted value
            // console.log(`Lift Discount Applied: ${liftDiscount}, Discounted Floor Total: ${discountedFloorTotal}, Total after lift discount on floors: ${total}`);
        }
    
        // Helper costs
        const loadingTime = parseInt(formData['loading-time'] ? formData['loading-time'].split(":")[0] : 0);
    
            // Helper costs
        const helperCount = parseInt(formData['help-needed'] || 0);
        // const loadingTime = parseInt(formData['loading-time'] ? formData['loading-time'].split(":")[0] : 0);
        let helperTravelPerhour; // Declare the variable here
    
        const helperCostPerHour = pricing.helper_per_hour || 0;
           if (helperCount === 1) {
            helperTravelPerhour = totalHours * 10;
        } else if (helperCount === 2) {
            helperTravelPerhour = totalHours * 20;
        } else if (helperCount === 0){
            helperTravelPerhour = 0;
        }
        const helperCost = helperTravelPerhour + (helperCount * loadingTime * helperCostPerHour );
        total += helperCost;
        
        // Van-specific pricing
        const vanType = formData['van-option'] || 'luton-van'; // Default to luton if not set
        const vanPricing = pricing[`${vanType}_min_fee`] ? pricing : {};
    
        total += parseFloat(vanPricing[`${vanType}_min_fee`] || 0);
        const miles = parseInt(document.querySelector('#no-of-miles').value || 0);  // Miles input (e.g., 220)
        total += miles * 1;  
        total += totalHours * vanPricing[`${vanType}_per_hour`];
        
        // If ride as passenger is selected (1), multiply miles by 0.60 and add to total
            if (formData['ride-in-van'] === 'yes') {
            
            riding = miles * 0.60;
              if (riding <= total) {
                    total += 20;
                } else {
                    total += riding;
                }
        // console.log(`Ride as Passenger: Yes, Adding 0.60 * Miles: ${riding}, Total after ride as passenger: ${total}`);
      }
        const extraStops1 = parseInt(formData['stop-1'] || 0);
        const extraStops2 = parseInt(formData['stop-2'] || 0);
        const extraStops3 = parseInt(formData['stop-3'] || 0);
        const extraStops4 = parseInt(formData['stop-4'] || 0);
        if (extraStops1 !== 0) {
            extraStops = 1; 
        } else if (extraStops2 !== 0) {
            extraStops = 2; 
        }else if (extraStops3 !== 0) {
            extraStops = 3; 
        } else if (extraStops4 !== 0) {
            extraStops = 4; 
        }else {
            extraStops = 0;
        }
        total += extraStops * (vanPricing[`${vanType}_extra_stop`] || 0);
        const stopDuration = parseInt(formData['extra_stop_duration'] || 0);
        total += stopDuration * (vanPricing[`${vanType}_extra_stop_time`] || 0);
        let lutonLoadingPrice = vanPricing['luton_loading_time'];
        let lutonUnloadingPrice = vanPricing['luton_unloading_time'];
        let mwbLoadingPrice = vanPricing['mwb_loading_time'];
        let mwbUnloadingPrice = vanPricing['mwb_unloading_time'];
        let lwbLoadingPrice = vanPricing['lwb_loading_time'];
        let lwbUnloadingPrice = vanPricing['lwb_unloading_time'];
        let loadingPrice = 0;
        let unloadingPrice = 0;
        // Switch or if statement to determine the selected van type's loading and unloading prices
        if(vanType === 'luton'){
            loadingPrice = lutonLoadingPrice;
            unloadingPrice = lutonUnloadingPrice;
        } else if(vanType === 'mwb'){
            loadingPrice = mwbLoadingPrice;
            unloadingPrice = mwbUnloadingPrice;
        } else if(vanType === 'lwb'){
            loadingPrice = lwbLoadingPrice;
            unloadingPrice = lwbUnloadingPrice;
        } else {
            console.log("Unknown van type");
        }
        
        // Parsing the loading and unloading times from the form
        const unloadingTime = parseInt(formData['loading-time'] ? formData['loading-time'].split(":")[0] : 0);
        
        // Calculating the total based on the loading and unloading prices
        total += loadingTime * loadingPrice;
        total += unloadingTime * unloadingPrice;
    
        const advancePayment = (total * 0.4).toFixed(2); // Calculate 40% of total
        document.querySelector('#calculated-price').innerHTML = `
            <b>Total Price:</b> £${total.toFixed(2)}<br>
            </br>`;
             document.querySelector('#calculated-price-details').innerHTML = `
            </br><small style="font-size:14px; margin:10px 0px 20px 0px; color:#000;"><span style="color:red;">*</span>
                <b>You need to pay 40% of the total amount which is <b> £${advancePayment}</b> now. The remaining amount will be charged on the working day.</b>
            </small> <br>
            <small style="font-size:14px; margin:10px 0px 20px 0px; color:#000;"><span style="color:red;">*</span>
                <b>By clikcing on Make Payment you will be charged 40% of the total amount. If you want to continue with full 100% amount  <a href="#" id="submitFullPaymentStep">Click here</a>.</b>
            </small> <br></br>`;
    
        document.querySelector('#finalCalculatedPrice').value = total.toFixed(2);
        
            // console.log(`Final Total: ${total.toFixed(2)}`);
            return total.toFixed(2); // Return total rounded to 2 decimal places
        }

    function sendEmailWithPrice(formData) {
        var totalPrice = document.querySelector('#finalCalculatedPrice').value;
        $.ajax({
            url: manAndVanAjax.ajaxUrl,
            type: 'POST',
            data: {
                action: 'send_price_email',
                form_data: formData,
                // form_data: JSON.stringify(formData), // Ensure correct formatting
                total_price: totalPrice, // Send the value
                nonce: manAndVanAjax.nonce,
            },
            success: function (response) {
                if (response.success) {
                    console.log('Price details have been sent to your email.');
                } else {
                    // console.error('Failed to send email:', response.data);
                }
            },
            error: function (xhr, status, error) {
                // console.error('Email sending error:', error);
            },
        });
    }


    $(document).on('click', "a[href='#next']", function () {
        setTimeout(checkCurrentStep, 100); // Small delay to ensure transition
    });

    // Function to check if the current step is step 4
    function checkCurrentStep() {
        
        if ($("#wizard-h-5").hasClass("current")) {
            submitManAndVanForm();
        }
    }

    // Function to collect form data
    function collectFormData() {
        var formData = {};
    
        $('#wizard .form-control, #dynamic-options .form-control').each(function () {
            var fieldName = $(this).attr("name");
            var fieldValue = $(this).val();
            if (fieldName) {
                formData[fieldName] = fieldValue;
            }
        });
    
        // Fetch the selected radio button values explicitly
        formData["help-needed"] = $("input[name='help-needed']:checked").val();
        formData["van-option"] = $("input[name='van-option']:checked").val();
    
        return formData;
    }

    // Function to display price breakdown
    function displayPriceBreakdown(formData, pricing) {
        let breakdown = `<h4>Price Breakdown:</h4><ul>`;
        breakdown += `<li><strong>Pickup Floor:</strong> £${parseFloat(formData['pickup-floor'] * pricing.floor_pickup || 0).toFixed(2)}</li>`;
        breakdown += `<li><strong>Destination Floor:</strong> £${parseFloat(formData['destination-floor'] * pricing.floor_dropoff || 0).toFixed(2)}</li>`;
    
        if (formData['lift-available'] === 'yes') {
            breakdown += `<li><strong>Lift Discount Applied:</strong> -${pricing.lift_discount}%</li>`;
        }
    
        console.log(breakdown); // Log breakdown (Replace this with actual display logic if needed)
    }

    // Function to save data to CPT
    function saveDataToCPT(formData) {
        $.ajax({
            url: manAndVanAjax.ajaxUrl,
            type: 'POST',
            data: {
                action: 'save_all_data_to_cpt',
                form_data: formData,
                nonce: manAndVanAjax.nonce
            },
            success: function (response) {
                if (response.success) {
                    console.log('Data saved successfully.');
                } else {
                    console.log('Failed to save data: ' + response.data);
                }
            },
            error: function (xhr, status, error) {
                console.error('Error saving data to CPT: ', error);
            }
        });
    }

$(document).ready(function () {
    $("#showInventory").on("change", function () {
        if ($(this).is(":checked")) {
            $("#dynamic-options").show(); // Show the options when checked
        } else {
            $("#dynamic-options").hide(); // Hide the options when unchecked
        }
    });
    $("#showInventory, #inventory-later").on("change", function () {
        if ($("#showInventory").is(":checked")) {
            $("#inventory-later").prop("disabled", true).removeAttr("required");
        } else {
            $("#inventory-later").prop("disabled", false).attr("required", "required");
        }
    
        if ($("#inventory-later").is(":checked")) {
            $("#showInventory").prop("disabled", true).removeAttr("required");
        } else {
            $("#showInventory").prop("disabled", false).attr("required", "required");
        }
    });


    $(".service-checkbox").on("change", function () {
        // Check if at least one checkbox is checked
        const isAnyChecked = $(".service-checkbox:checked").length > 0;
        
        // Show or hide the paragraph based on the checkbox state
        if (isAnyChecked) {
            $(".on-sight p").fadeIn();
        } else {
            $(".on-sight p").fadeOut();
        }
    });
    
    
    $(document).ready(function () {
        $(document).on('input', '.pickup-loc, .destination-loc, .stop-input', function () {
            fetchSuggestions($(this));
        });
    
    let stopCount = 0;
    const maxStops = 4;

    // Function to add a new stop field
    $('#add-stop-btn').on('click', function () {
    
        if (stopCount >= maxStops) {
            alert("Maximum of 4 stops allowed.");
            return;
        }
        stopCount++;
    
        const stopField = $(`
            <div class="form-holder stop-field" style="margin-top: 10px;">
                <label for="stop-${stopCount}">Stop ${stopCount}</label>
                <div style="display: flex; align-items: center; position: relative;">
                    <input type="text" id="stop-${stopCount}" name="stop-${stopCount}" class="form-control stop-input" style="flex: 1; margin-right: 10px;" placeholder="Enter stop location" required>
                    <button type="button" class="btn btn-danger remove-stop-btn" style="padding: 5px 10px;">&times;</button>
                </div>
            </div>`);
    
        $('#stops-container').append(stopField);
    
        attachAutocomplete(`#stop-${stopCount}`);
    });

    // function attachAutocomplete(selector) {
    //     const inputElement = document.querySelector(selector);
    
    //     if (inputElement) {
    //       const autocomplete = new google.maps.places.Autocomplete(inputElement, {
    //             componentRestrictions: { country: 'GB' },
    //             types: ['geocode']
    //         });

    
    //         autocomplete.addListener('place_changed', function () {
    //             const place = autocomplete.getPlace();
    //             if (place.geometry) {
    //                 calculateDistance();
    //             }
    //         });
    //     }
    // }
    function attachAutocomplete(selector) {
    const inputElement = document.querySelector(selector);

    if (inputElement) {
        const autocomplete = new google.maps.places.Autocomplete(inputElement, {
            componentRestrictions: { country: 'GB' },
            types: ['geocode'] // This ensures more precise, address-level suggestions
        });

        autocomplete.addListener('place_changed', function () {
            const place = autocomplete.getPlace();
            if (place.geometry) {
                calculateDistance();
            } else {
                console.log('No geometry data found for selected place.');
            }
        });
    }
}


    // Initialize Autocomplete for existing pickup and destination inputs
    function initAutocomplete() {
        attachAutocomplete('#pickup-location');
        attachAutocomplete('#destination-location');
    }

    // Ensure Google Maps API loads before running the script
    google.maps.event.addDomListener(window, 'load', initAutocomplete);

    function fetchSuggestions(inputField) {
        const searchQuery = inputField.val();
    
        if (searchQuery.length > 2) {
                if ($.isNumeric(searchQuery)) {
                // If input is a numeric ZIP code, use Google Maps Geocoder
                const geocoder = new google.maps.Geocoder();
                geocoder.geocode({ 'address': searchQuery, 'componentRestrictions': { country: 'GB' } }, function (results, status) {
                    if (status === 'OK' && results.length > 0) {
                        const place = results[0];
                        inputField.val(place.formatted_address); // Replace ZIP with full address
                        calculateDistance(); // Recalculate distance
                    } else {
                        console.log('No location found for this ZIP code.');
                    }
                });
            } else {
                // Perform AJAX request for suggestions (existing functionality)
                
                $.ajax({
                    url: manAndVanAjax.ajaxUrl, // URL for the AJAX request
                    type: 'POST',
                    data: {
                        action: 'fetch_location_suggestions', // Must match PHP action
                        search: searchQuery, // Pass search query to backend
                        country: 'GB' // Restrict suggestions to UK
                    },
                    success: function(response) {
                        if (response.success) {
                            displaySuggestions(response.data, inputField); // Show suggestions
                        } else {
                            console.log('No suggestions found');
                        }
                    },
                    error: function() {
                        console.log('Error fetching data');
                    }
                });
            }
        }
    }
    // Function to display location suggestions below the input field
    function displaySuggestions(suggestions, inputField) {
       
    }

    let map; // Declare the map globally
    let directionsRenderer;

    // Function to initialize map with default UK view
        function initMap() {
            map = new google.maps.Map(document.getElementById("map"), {
                zoom: 6,
                center: { lat: 55.3781, lng: -3.4360 }, // Centered on the UK
            });
            directionsRenderer = new google.maps.DirectionsRenderer();
            directionsRenderer.setMap(map); // Attach renderer to the map
    }


    function calculateDistance() {
        if (typeof google === 'undefined' || !google.maps) {
            console.error('Google Maps API is not loaded.');
            return;
        }
    
        const pickup = $('.pickup-loc').val();
        const destination = $('.destination-loc').val();
        const stops = $('.stop-input').map(function () {
            return $(this).val();
        }).get();
    
        if (!pickup || !destination) {
            return; // Wait until both locations are provided
        }
    
        const waypoints = stops.map(stop => ({ location: stop, stopover: true }));
        const directionsService = new google.maps.DirectionsService();
    
        directionsService.route(
            {
                origin: pickup,
                destination: destination,
                waypoints: waypoints,
                optimizeWaypoints: false,
                travelMode: 'DRIVING',
            },
            function (response, status) {
                if (status === 'OK') {
                    directionsRenderer.setDirections(response); // Draw the route
    
                    const route = response.routes[0];
                    let totalDistance = 0;
                    let totalDuration = 0;
                    route.legs.forEach(leg => {
                        totalDistance += leg.distance.value; // meters
                        totalDuration += leg.duration.value; // seconds
                    });
    
                    const distanceInMiles = (totalDistance / 1609.34).toFixed(2);
                    const hours = Math.floor(totalDuration / 3600);
                    const minutes = Math.floor((totalDuration % 3600) / 60);
                    const durationText = `${hours > 0 ? hours + ' hrs ' : ''}${minutes} mins`;
    
                    $('#miles-count').html(`
                        <div><b>Distance:</b> ${distanceInMiles} miles</div>
                        <div><b>Estimated Travel Time:</b> ${durationText}</div>
                    `);
    
                    $('#no-of-miles').val(distanceInMiles);
                    $('#estimated-time').val(durationText);
                    $('#estimatedTravelTime').text(durationText);
    
                    // Update the van duration dropdown dynamically
                    updateVanDurationDropdown(hours, minutes);
                } else {
                    console.error('Error calculating route:', status);
                }
            }
        );
    }
    
    // Function to update the estimated travel time and dropdown options dynamically
  function updateTravelTimeDisplay(travelTime) {
    if (!travelTime || travelTime.hours === undefined || travelTime.minutes === undefined) {
        console.error("Invalid travel time data.");
        return;
    }

    const { hours, minutes } = travelTime;

        $('#estimatedTravelTime').text(`${hours} hours and ${minutes} minutes`);

    // Call dropdown update
    updateVanDurationDropdown(hours, minutes);
}

// function updateVanDurationDropdown(baseHours, baseMinutes) {
//     console.log("Dropdown base time →", baseHours, baseMinutes);

//     const dropdown = $('#loading-time');
//     dropdown.empty(); // Clear existing options

//     const firstOption = `${baseHours}:${baseMinutes.toString().padStart(2, '0')}`;
//     dropdown.append(`<option value="${firstOption}" selected>${firstOption}</option>`);

//     for (let i = 1; i <= 5; i++) {
//         const newHours = baseHours + i;
//         const formattedTime = `${newHours}:${baseMinutes.toString().padStart(2, '0')}`;
//         dropdown.append(`<option value="${formattedTime}">${formattedTime}</option>`);
//     }
// }

function updateVanDurationDropdown(baseHours, baseMinutes) {

    const dropdown = $('#loading-time');
    dropdown.empty(); // Clear existing options

    // Round minutes
    let roundedHours = baseHours;
    let roundedMinutes = 0;

    if (baseMinutes <= 30) {
        roundedMinutes = 30;
    } else {
        roundedHours += 1;
        roundedMinutes = 0;
    }

    const firstOption = `${roundedHours}:${roundedMinutes.toString().padStart(2, '0')}`;
    dropdown.append(`<option value="${firstOption}" selected>${firstOption}</option>`);

    // Add 5 more options increasing hours only
    for (let i = 1; i <= 5; i++) {
        const newHours = roundedHours + i;
        const formattedTime = `${newHours}:${roundedMinutes.toString().padStart(2, '0')}`;
        dropdown.append(`<option value="${formattedTime}">${formattedTime}</option>`);
    }
}


    function processRoute(pickup, destination, waypoints) {
        if (!pickup || !destination) {
            return; // Don't show an alert; just wait for the user to enter both locations.
        }
    
        const directionsService = new google.maps.DirectionsService();
        directionsService.route({
            origin: pickup,
            destination: destination,
            waypoints: waypoints,
            optimizeWaypoints: false,
            travelMode: 'DRIVING',
        }, function (response, status) {
            if (status === 'OK') {
                directionsRenderer.setDirections(response);
                const route = response.routes[0];
                let totalDistance = 0;
                let totalDuration = 0;
                route.legs.forEach(leg => {
                    totalDistance += leg.distance.value; // meters
                    totalDuration += leg.duration.value; // seconds
                });
    
                const distanceInMiles = (totalDistance / 1609.34).toFixed(2);
                const hours = Math.floor(totalDuration / 3600);
                const minutes = Math.floor((totalDuration % 3600) / 60);
                const durationText = `${hours > 0 ? hours + ' hrs ' : ''}${minutes} mins`;
    
                $('#miles-count').html(`
                    <div><b>Distance:</b> ${distanceInMiles} miles</div>
                    <div><b>Estimated Travel Time:</b> ${durationText}</div>
                `);
    
                $('#no-of-miles').val(distanceInMiles);
                $('#estimated-time').val(durationText);
            } else {
                console.error('Error calculating route:', status);
            }
        });
    }


    // Load the map when the page is ready
    $(document).ready(function () {
     if (!$('body').hasClass('woocommerce-checkout')) {
            initMap();
        }
        
    });
 
    // Event to remove stops dynamically and recalculate
    $(document).on('click', '.remove-stop-btn', function () {
        $(this).closest('.stop-field').remove(); // Remove the stop field
        calculateDistance(); // Recalculate the distance and time
    });
    
        // Update labels for dynamic stop fields
        function updateStopLabels() {
            $('#stops-container .stop-field').each(function (index) {
                const newLabel = `Stop ${index + 1}`;
                const newId = `stop-${index + 1}`;
                $(this).find('label').text(newLabel);
                $(this).find('input').attr('id', newId).attr('name', newId);
            });
        }
    });
    
  
    // Finish button handling
    $("a[href='#finish']").on('click', function (e) {
        e.preventDefault();
        var formData = {};
    
        // Collect form data
        $('#wizard .form-control, #dynamic-options .form-control').each(function () {
            var fieldName = $(this).attr("name");
            var fieldValue = $(this).val();
            if (fieldName) {
                formData[fieldName] = fieldValue;
            }
        });
        
        
         // Explicitly fetch the selected radio button value
        formData["help-needed"] = $("input[name='help-needed']:checked").val();
        formData["van-option"] = $("input[name='van-option']:checked").val();
        formData["your-name"] = $("input[name='your-name']").val();
        formData["your-email"] = $("input[name='your-email']").val();
        formData["your-phone"] = $("input[name='your-phone']").val();
        formData["your-message"] = $("input[name='your-message']").val();

    
        // Fetch pricing data from backend
        $.ajax({
            url: manAndVanAjax.ajaxUrl,
            type: 'POST',
            data: {
                action: 'get_van_pricing',
                nonce: manAndVanAjax.nonce
            },
            success: function (response) {
                if (response.success) {
                    var pricing = response.data;
    
                    var totalPrice = calculate_price(formData, pricing);
                    
                    if (isNaN(totalPrice)) {
                        console.error("Calculated total price is not a valid number.");
                        return;
                    }
    
                    let breakdown = `<h4>Price Breakdown:</h4><ul>`;
                    breakdown += `<li><strong>Pickup Floor:</strong> £${parseFloat(formData['pickup-floor'] * pricing.floor_pickup || 0).toFixed(2)}</li>`;
                    breakdown += `<li><strong>Destination Floor:</strong> £${parseFloat(formData['destination-floor'] * pricing.floor_dropoff || 0).toFixed(2)}</li>`;
                    
                    if (formData['lift-available'] === 'yes') {
                        breakdown += `<li><strong>Lift Discount Applied:</strong> -${pricing.lift_discount}%</li>`;
                    }
                    // Save the form data to CPT
                    $.ajax({
                        url: manAndVanAjax.ajaxUrl,
                        type: 'POST',
                        data: {
                            action: 'save_all_data_to_cpt',
                            form_data: formData,
                            nonce: manAndVanAjax.nonce
                        },
                        success: function (response) {
                            if (response.success) {
                            } else {
                                console.log('Failed to save data: ' + response.data);
                            }
                        },
                        error: function (xhr, status, error) {
                            console.error('Error saving data to CPT: ', error);
                        }
                    });
                } else {
                    alert('Failed to retrieve pricing data: ' + response.data);
                }
            },
            error: function (xhr, status, error) {
                console.error('Error fetching pricing data: ', error);
            }
        });
    });



    function getPricingData(callback) {
        let price = $('#calculated-price').val(); 
        if (!price) {
            console.error('Price not found in #calculated-price');
            return;
        }
    
        $.ajax({
            url: manAndVanAjax.ajaxUrl,
            type: 'POST',
            data: {
                action: 'fetch_van_pricing_data',
                nonce: manAndVanAjax.nonce,
                calculated_price: price, 
                },
            success: function (response) {
                if (response.success) {
                    callback(response.data);
                } else {
                    console.error('Error fetching pricing data:', response.data);
                    alert('Failed to fetch pricing data.');
                }
            },
            error: function (xhr, status, error) {
                console.error('AJAX Error:', error);
            },
        });
    }


    $(document).on('click', '#submitFullPaymentStep', function (e) {
        
        
        e.preventDefault();
    
        var price = $('#finalCalculatedPrice').val(); // Get calculated price
    
        $.ajax({
            type: 'POST',
            url: manAndVanAjax.ajaxUrl,
            data: {
                action: 'process_full_checkout',
                price: price
            },
            success: function(response) {
                if (response.success) {
                    window.location.href = response.data.redirect_url;
                } else {
                    // Handle error message if needed
                    console.log(response.data.message);
                }
            }
        });
    });


    $(document).on('click', '#submitFinalStep', function (e) {
          e.preventDefault();
        var price = $('#finalCalculatedPrice').val(); // Get calculated price
        
        $.ajax({
            type: 'POST',
            url: manAndVanAjax.ajaxUrl,
            data: {
                action: 'process_custom_checkout',
                price: price
            },
            success: function(response) {
                if (response.success) {
                    window.location.href = response.data.redirect_url;
                } else {
                    // console.log(response.data.message);
                }
            }
        });

    });
});