<?php

// Register shortcode
function form_wizard_shortcode() {
    ob_start();
    ?>
    <div class="wrapper form-wrapper">
        <!--<div class="image-holder">-->
        <!--    <img src="https://beta.thetechlenz.com/wp-content/uploads/2025/01/png-clipart-ford-transit-connect-van-car-ford-motor-company-van-truck-mode-of-transport-fotor-bg-remover-2025010717392.png" alt="">-->
        <!--</div>-->
        <form action="" id="wizardFormData">
            <div id="wizard">
                <!-- SECTION 1 -->
                <h4></h4>
                <section>
                 <div class="form-group">
                    <div class="form-row">
                        <div class="form-holder mb-3">
                            <label for="pickup-location">Pickup Location *</label>
                            <input type="text" id="pickup-location" name="pickup-location" class="form-control pickup-loc" required>
                        </div>
                        <div class="form-holder mb-3">
                            <label for="destination-location">Destination *</label>
                            <input type="text" id="destination-location" class="form-control destination-loc" name="destination-location" required>
                        </div>
                    </div>
                    <div id="miles-count">
                        <!--Miles Count Will be displayed here -->
                    </div>
                    <div id="stops-container">
                        <!-- Dynamic stops will be added here -->
                    </div>
                    
                    <div id="map" style="width: 100%; height: 200px;"></div>
                    
                    <button type="button" id="add-stop-btn" class="btn custom-btn mt-3">Add Stop</button>
                    <p id="distance-display" class="mt-3"></p>
                </div>
                    <div class="form-row">
                        <label for="pickup-date">Pickup Date</label>
                        <input type="date" name="pickup-date" id="pickup-date" class="form-control" required>
                    </div>
                    <!--<div class="form-row">-->
                    <!--    <label for="pickup-time">Pickup Time</label>-->
                    <!--    <input type="time" id="pickup-time" name="pickup-time" class="form-control" required>-->
                    <!--</div>-->
                    <div class="form-row">
                        <label for="pickup-time">Pickup Time</label>
                        <select id="pickup-time" name="pickup-time" class="form-control" required>
                            <option value="">Select Pickup Time</option>
                            <option value="5:00-6:00">5:00 - 6:00 AM</option>
                            <option value="6:00-7:00">6:00 - 7:00 AM</option>
                            <option value="7:00-8:00">7:00 - 8:00 AM</option>
                            <option value="8:00-9:00">8:00 - 9:00 AM</option>
                            <option value="9:00-10:00">9:00 - 10:00 AM</option>
                            <option value="10:00-11:00">10:00 - 11:00 AM</option>
                            <option value="11:00-12:00">11:00 - 12:00 PM</option>
                            <option value="12:00-13:00">12:00 - 1:00 PM</option>
                            <option value="13:00-14:00">1:00 - 2:00 PM</option>
                            <option value="14:00-15:00">2:00 - 3:00 PM</option>
                            <option value="15:00-16:00">3:00 - 4:00 PM</option>
                            <option value="16:00-17:00">4:00 - 5:00 PM</option>   
                        </select>
                    </div>
                    <input type="hidden" id="no-of-miles" name="no-of-miles" value="">
                    <input type="hidden" id="estimated-time" name="estimated-time" value="">

                    
                </section>
                
              
                <h4></h4>
                <section>
                    <p style="padding-bottom:20px;">The number of floors your items will be carried up/down by the movers.</p>
                    <div class="form-row mt-2">
                        <label for="pickup-floor">Pick-Up Floor *</label>
                        <select id="pickup-floor" name="pickup-floor" class="form-control" required>
                            <option value="">Select a Value</option>
                            <option value="0">Ground Floor</option>
                            <option value="1">1st Floor</option>
                            <option value="2">2nd Floor</option>
                            <option value="3">3rd Floor</option>
                            <option value="4">4th Floor</option>
                            <option value="5">5th Floor</option>
                            <option value="6">6th Floor</option>
                            <option value="7">7th Floor</option>
                            <option value="8">8th Floor</option>
                            <option value="9">9th Floor</option>
                            <option value="10">10+ Floors</option>
                        </select>
                    </div>
                    <div class="form-row">
                        <label for="destination-floor">Destination Floor *</label>
                        <select id="destination-floor" name="destination-floor" class="form-control" required>
                            <option value="">Select a Value</option>
                            <option value="0">Ground Floor</option>
                            <option value="1">1st Floor</option>
                            <option value="2">2nd Floor</option>
                            <option value="3">3rd Floor</option>
                            <option value="4">4th Floor</option>
                            <option value="5">5th Floor</option>
                            <option value="6">6th Floor</option>
                            <option value="7">7th Floor</option>
                            <option value="8">8th Floor</option>
                            <option value="9">9th Floor</option>
                            <option value="10">10+ Floors</option>
                        </select>
                    </div>
                    <div class="form-row">
                        <label for="lift-available"> Lift Available? *</label>
                        <select id="lift-available" name="lift-available" class="form-control" required>
                            <option value="no">No</option>
                            <option value="yes">Yes</option>
                        </select>
                    </div>
                </section>


                <!-- SECTION 4 -->
                <h4></h4>
                <section>
                    <div class="custom-radio-selection">
                        <div class="the-product">
                            <div class="item">
                                <label for="luton-van">
                                    <input type="radio" id="luton-van" name="van-option" value="luton" checked required />
                                    <span class="thumb">
                                        <img src="https://beta.thetechlenz.com/wp-content/uploads/2024/12/luton-van.png" alt="3.5 Ton Luton Van" />
                                        <div class="purchase">
                                            <h6>3.5 Ton Luton Van</h6>
                                        </div>
                                    </span>
                                </label>
                            </div>
                      
                            <div class="item">
                                <label for="lwb-transit">
                                    <input type="radio" id="lwb-transit" name="van-option" value="lwb" required />
                                    <span class="thumb">
                                        <img src="https://beta.thetechlenz.com/wp-content/uploads/2024/12/LWB-van.png" alt="Large Van" />
                                        <div class="purchase">
                                            <h6>Large Van</h6>
                                        </div>
                                    </span>
                                </label>
                            </div>
                                  <div class="item">
                                <label for="mwb-transit">
                                    <input type="radio" id="mwb-transit" name="van-option" value="mwb" required />
                                    <span class="thumb">
                                        <img src="https://beta.thetechlenz.com/wp-content/uploads/2024/12/MWB-Transition-van.png" alt="MWB Transit Van" />
                                        <div class="purchase">
                                            <h6>Medium Van</h6>
                                        </div>
                                    </span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div class="form-row" style="margin-top:40px;">
                        <label for="ride-in-van">Ride in Van as a Passenger? *</label>
                        <select id="ride-in-van" name="ride-in-van" class="form-control" required>
                            <option value="no">No</option>
                            <option value="yes">Yes</option>
                        </select>
                    </div>
                </section>

                <!-- SECTION 5 -->
                <h4></h4>
                <section>

                 
                    <div class="form-row">
                        <label for="help-needed">Do you need help? *</label>
                        <div class="help-options">
                           <?php 
                            $plugin_url = plugin_dir_url(__FILE__) . '../assets/images/'; 
                            ?>
                            <div class="d-flex">
                                <label class="radio-input">
                                    <input type="radio" name="help-needed" id="help-needed-0" class="form-check-input" value="0-help" required checked />
                                    <span class="thumb">
                                        <img src="<?php echo esc_url($plugin_url . 'customer.png'); ?>" alt="No Help Needed" />
                                    </span>
                                    Will Do It Myself
                                </label>
                                <label class="radio-input">
                                    <input type="radio" name="help-needed" id="help-needed-1" class="form-check-input" value="1-person" />
                                    <span class="thumb">
                                        <img src="<?php echo esc_url($plugin_url . '1-man.png'); ?>" alt="I need 1 person" />
                                    </span>
                                    Driver Helps
                                </label>
                                <label class="radio-input">
                                    <input type="radio" name="help-needed" id="help-needed-2" class="form-check-input" value="2-people" />
                                    <span class="thumb">
                                        <img src="<?php echo esc_url($plugin_url . '2-man.png'); ?>" alt="I need 2 people" />
                                    </span>
                                    I Need 2 Person
                                </label>
                            </div>

                            <p style="margin-top:10px;"><small class="help-text"><b> 
                                <span style="color: red;">*</span> There must be adequate help available for lifting where required if you choose One Person to Load/Unload.
                            </b></small></p>
                            <p><small class="help-text"><b>
                                <span style="color: red;">*</span> If you are moving heavy/bulky items such as furniture, appliances, please choose Two People to Load/Unload.
                            </b></small></p>
                        </div>
                    </div>
                 


                    <div class="form-row">
                        <h4 style="margin-bottom:5px; padding-top:10px;">How many hours do you need the van?</h4>
                        <p>Your drive will take about <b><span id="estimatedTravelTime"></span></b>. Plan for loading/unloading time, and don’t worry if it takes longer—you can keep the van until you’re all moved in!
                        </p>
                        
                        <select id="loading-time" name="loading-time" class="form-control" required>
                            <option value="1:00">1:00</option>
                          
                            <!-- options dynamically here -->
                        </select>
                    </div>
                   
                </section>
                
                <!-- SECTION 6 -->
                    <h4></h4>
                <section>

                      <div class="form-group">
                        <div class="form-row">
                            <div class="form-holder">
                                <label for="your-name">Your Name *</label>
                                <input id ="your-name" name="your-name"type="text" class="form-control" required>
                            </div>
                            <div class="form-holder" style="margin-top:10px;">
                                <label for="your-email">Your Email *</label>
                                <input type="email" id="your-email" name="your-email" class="form-control" required>
                            </div>
                            <div class="form-holder" style="margin-top:10px;">
                                <label for="your-phone">Phone No. *</label>
                                <input type="number" name="your-phone" id="your-phone" class="form-control" required>
                            </div>
                             <div class="form-holder" style="margin-top:10px;">
                                <label for="your-message">Your Message</label>
                                <!--<input type="textarea" >-->
                                <textarea name="your-message" id="your-message" class="form-control" style="height:100px !important;"></textarea>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- SECTION 7 -->
                <h4></h4>
                <section>
                    <div id="calculated-price"></div>
                    <div id="allSubmittedData"></div>
                    <input type="hidden" id="finalCalculatedPrice" name="final-calculated-price" value=""/>  
                    <div class="form-row" style="margin-top:20px;">
                        <div>
                            <div id="calculated-price-details"></div>
                            <label>
                                <input type="checkbox" id="additional-charges" name="additional-charges" value="true" required>
                                By proceeding, you accept our Terms & Conditions. Extra charges may apply, including <b> £50 per half-hour overrun,</b> parking, congestion, and tolls.
                            </label>
                        </div>
                    </div>
                    
                    
                </section>
            </div>
            <!-- Bootstrap Modal with Form -->
           

        </form>
    </div>
     

    <?php
    return ob_get_clean();
}
// Register shortcode
add_shortcode('form_wizard', 'form_wizard_shortcode');
