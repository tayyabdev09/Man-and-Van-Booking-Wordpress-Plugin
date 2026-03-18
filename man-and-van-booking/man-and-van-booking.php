<?php
/*
Plugin Name: Man and Van Booking
Description: A multi-step booking form for man and van services.
Version: 1.0
Author: Tayyab Naqvi
*/

if (!defined('ABSPATH')) {
    exit; // Exit if accessed directly.
}

register_activation_hook(__FILE__, 'check_woocommerce_and_create_product');

function check_woocommerce_and_create_product() {
    // Check if WooCommerce is installed & active
    if (!class_exists('WooCommerce')) {
        // Show admin notice and stop plugin activation
        wp_die(
            'This plugin requires WooCommerce. Please install and activate WooCommerce before using this plugin.',
            'Plugin Dependency Error',
            array('back_link' => true)
        );
    }

    // Check if the product already exists
    $existing_product_id = get_option('custom_checkout_product_id');

    if (!empty($existing_product_id) && get_post_status($existing_product_id) == 'publish') {
        return; // Product already exists
    }

    // Create new WooCommerce product
    $product = new WC_Product_Simple();
    $product->set_name('Custom Checkout Product');
    $product->set_status('publish');
    $product->set_catalog_visibility('hidden');
    $product->set_price(0);
    $product->set_regular_price(0);
    $product->set_virtual(true);
    $product->save();

    // Save product ID to prevent duplicate creation
    update_option('custom_checkout_product_id', $product->get_id());
}



function enqueue_latest_bootstrap() {
    // Enqueue Bootstrap CSS (latest version)
    wp_enqueue_style('bootstrap-css', 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha1/dist/css/bootstrap.min.css', [], null, 'all');

    // Enqueue Bootstrap JS (latest version)
    wp_enqueue_script('bootstrap-js', 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha1/dist/js/bootstrap.bundle.min.js', ['jquery'], null, true);
}
add_action('wp_enqueue_scripts', 'enqueue_latest_bootstrap');
function man_and_van_enqueue_scripts() {
    // Generate a unique version string to prevent caching issues.
    $unique_version = time(); // You can also use wp_generate_uuid4() for a more random string.
    
    // Enqueue Google Maps API with libraries=places and region=GB for UK restriction.
    wp_enqueue_script(
        'google-maps-api',
        'https://maps.googleapis.com/maps/api/js?key=AIzaSyC8JiUkffFlt5xOj3rR1hd0qI_7Cqsb5FU&libraries=places&region=GB',
        array(),
        null,
        true
    );

    // Enqueue JavaScript and CSS files.
    wp_enqueue_script(
        'man-and-van-script',
        plugin_dir_url(__FILE__) . 'assets/js/form.js',
        ['jquery'],
        $unique_version, // Append unique version.
        true
    );
    
    wp_enqueue_style(
        'man-and-van-style',
        plugin_dir_url(__FILE__) . 'assets/css/custom-style.css',
        [],
        $unique_version // Append unique version.
    );

    wp_enqueue_style(
       'form-wizard-style', 
       plugin_dir_url(__FILE__) . 'assets/css/style.css',
       []
    );

    // Generate nonce for AJAX request
    $nonce = wp_create_nonce('man_and_van_nonce');

    // Localize script for AJAX.
    wp_localize_script(
        'man-and-van-script',
        'manAndVanAjax',
        [
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => $nonce
        ]
    );

    wp_enqueue_script(
        'form-wizard-jquery',
        plugin_dir_url(__FILE__) . 'assets/js/jquery-3.3.1.min.js', array('jquery'), null, true);
        
    wp_enqueue_script(
        'form-wizard-steps', 
        plugin_dir_url(__FILE__) . 'assets/js/jquery.steps.js', array('jquery'), null, true);

    wp_enqueue_script(
        'form-wizard-main', 
        plugin_dir_url(__FILE__) . 'assets/js/main.js', array('jquery'), null, true);
}
add_action('wp_enqueue_scripts', 'man_and_van_enqueue_scripts');

// Register custom post type.
function man_and_van_register_cpt() {
    register_post_type('man_and_van_booking', [
        'labels' => [
            'name' => 'Man and Van Bookings',
            'singular_name' => 'Man and Van Booking',
        ],
        'public' => false,
        'has_archive' => false,
        'show_ui' => true,
        'supports' => ['title', 'custom-fields'],
    ]);
}
add_action('init', 'man_and_van_register_cpt');



// Register the settings page
function man_and_van_register_options_page() {
    add_menu_page(
        'Van Pricing Options',       
        'Van Pricing',               
        'manage_options',            
        'van_pricing_options',       
        'man_and_van_pricing_page',  
        'dashicons-admin-tools',     
        20                           
    );
}
add_action( 'admin_menu', 'man_and_van_register_options_page' );


function man_and_van_pricing_page() {
    $options = get_option( 'van_pricing_settings', [] );
    
    $fields = [
    'floor_pickup'       => 'Floor at Pick Up (£ per floor)',
    'floor_dropoff'      => 'Floor at Drop Off (£ per floor)',
    'lift_discount'      => 'Lift Available Discount (%)',
    'helper_per_hour'    => 'Helper (£ per hour)',

    // Luton Van
    'luton_min_fee'           => 'Luton Van Minimum Fee (£)',
    'luton_price_per_mile'    => 'Luton Van Price per Mile (£)',
    'luton_per_hour'          => 'Luton Van Per Hour (£)',
    'luton_extra_stop'        => 'Luton Van Extra Stop (£)',
    'luton_extra_stop_time'   => 'Luton Van Extra Stop Duration (10 mins, £)',
    'luton_loading_time'      => 'Luton Van Loading Time (£ per hour)',
    'luton_unloading_time'    => 'Luton Van Unloading Time (£ per hour)',
    'luton_ride_as_passenger' => 'Luton Van Ride as Passenger (£ or £0.60 per mile)',

    // LWB Van
    'lwb_min_fee'           => 'LWB Van Minimum Fee (£)',
    'lwb_price_per_mile'    => 'LWB Van Price per Mile (£)',
    'lwb_per_hour'          => 'LWB Van Per Hour (£)',
    'lwb_extra_stop'        => 'LWB Van Extra Stop (£)',
    'lwb_extra_stop_time'   => 'LWB Van Extra Stop Duration (10 mins, £)',
    'lwb_loading_time'      => 'LWB Van Loading Time (£ per hour)',
    'lwb_unloading_time'    => 'LWB Van Unloading Time (£ per hour)',
    'lwb_ride_as_passenger' => 'LWB Van Ride as Passenger (£ or £0.60 per mile)',

    // MWB Van
    'mwb_min_fee'           => 'MWB Van Minimum Fee (£)',
    'mwb_price_per_mile'    => 'MWB Van Price per Mile (£)',
    'mwb_per_hour'          => 'MWB Van Per Hour (£)',
    'mwb_extra_stop'        => 'MWB Van Extra Stop (£)',
    'mwb_extra_stop_time'   => 'MWB Van Extra Stop Duration (10 mins, £)',
    'mwb_loading_time'      => 'MWB Van Loading Time (£ per hour)',
    'mwb_unloading_time'    => 'MWB Van Unloading Time (£ per hour)',
    'mwb_ride_as_passenger' => 'MWB Van Ride as Passenger (£ or £0.60 per mile)',

    // SWB Van
    'swb_min_fee'           => 'SWB Van Minimum Fee (£)',
    'swb_price_per_mile'    => 'SWB Van Price per Mile (£)',
    'swb_per_hour'          => 'SWB Van Per Hour (£)',
    'swb_extra_stop'        => 'SWB Van Extra Stop (£)',
    'swb_extra_stop_time'   => 'SWB Van Extra Stop Duration (10 mins, £)',
    'swb_loading_time'      => 'SWB Van Loading Time (£ per hour)',
    'swb_unloading_time'    => 'SWB Van Unloading Time (£ per hour)',
    'swb_ride_as_passenger' => 'SWB Van Ride as Passenger (£ or £0.60 per mile)',
];

    ?>

    <div class="wrap">
        <h1>Van Pricing Options</h1>
        <form method="post" action="options.php">
            <?php
            settings_fields( 'van_pricing_group' );

            do_settings_sections( 'van_pricing_options' );
            ?>
            
            <table class="form-table">
                <?php foreach ( $fields as $key => $label ): ?>
                    <tr>
                        <th scope="row">
                            <label for="<?php echo esc_attr( $key ); ?>"><?php echo esc_html( $label ); ?></label>
                        </th>
                        <td>
                            <input 
                                type="text" 
                                id="<?php echo esc_attr( $key ); ?>" 
                                name="van_pricing_settings[<?php echo esc_attr( $key ); ?>]" 
                                value="<?php echo esc_attr( $options[$key] ?? '' ); ?>" 
                                class="regular-text"
                            />
                        </td>
                    </tr>
                <?php endforeach; ?>
            </table>

            <?php submit_button(); ?>
        </form>
    </div>
    <?php
}


// Register settings for van pricing
function man_and_van_register_settings() {
    register_setting( 'van_pricing_group', 'van_pricing_settings' );
}
add_action( 'admin_init', 'man_and_van_register_settings' );


    
    // Include the form.php file once
    require_once plugin_dir_path(__FILE__) . 'includes/form.php';
    

    function save_step_data() {
        // Check the nonce for security
        if ( ! isset( $_POST['nonce'] ) || ! wp_verify_nonce( $_POST['nonce'], 'man_and_van_nonce' ) ) {
            wp_send_json_error( 'Nonce validation failed.' );
        }

        $step = isset( $_POST['step'] ) ? sanitize_text_field( $_POST['step'] ) : '';
        $data = isset( $_POST['data'] ) ? $_POST['data'] : [];

        $_SESSION['step_' . $step] = $data; // Store in session

        wp_send_json_success($data);
    }
    add_action( 'wp_ajax_save_step_data', 'save_step_data' );
    add_action( 'wp_ajax_nopriv_save_step_data', 'save_step_data' );



// Handle saving all data to CPT
function save_all_data_to_cpt() {
    // Check the nonce for security
    if ( ! isset( $_POST['nonce'] ) || ! wp_verify_nonce( $_POST['nonce'], 'man_and_van_nonce' ) ) {
        wp_send_json_error( 'Nonce validation failed.' );
    }

    $form_data = isset( $_POST['form_data'] ) ? $_POST['form_data'] : [];

    if ( ! empty( $form_data ) ) {
        $post_title = isset( $form_data['your-name'] ) ? sanitize_text_field( $form_data['your-name'] ) : 'Anonymous';

        $post_data = array(
            'post_title'   => $post_title, 
            'post_content' => '',          
            'post_status'  => 'publish',   
            'post_type'    => 'man_and_van_booking', 
        );

        $post_id = wp_insert_post( $post_data );

        if ( $post_id ) {
            foreach ( $form_data as $key => $value ) {
                update_post_meta( $post_id, $key, sanitize_text_field( $value ) );
            }

            wp_send_json_success( array(
                'message' => 'Form data saved to CPT successfully.',
                'post_id' => $post_id,
                'form_data' => $form_data,
            ) );
        } else {
            wp_send_json_error( 'Failed to save data to CPT.' );
        }
    } else {
        wp_send_json_error( 'No form data found.' );
    }

    wp_die();
}

add_action( 'wp_ajax_save_all_data_to_cpt', 'save_all_data_to_cpt' );
add_action( 'wp_ajax_nopriv_save_all_data_to_cpt', 'save_all_data_to_cpt' );



// Fetch pricing data in backend
function get_van_pricing() {
    $pricing = get_option('van_pricing_settings');
    wp_send_json_success($pricing);
}
add_action('wp_ajax_get_van_pricing', 'get_van_pricing');
add_action('wp_ajax_nopriv_get_van_pricing', 'get_van_pricing');



function fetch_van_pricing_data() {
    if (!isset($_POST['nonce']) || !wp_verify_nonce($_POST['nonce'], 'man_and_van_nonce')) {
        wp_send_json_error('Invalid nonce.');
    }

    if (!isset($_POST['calculated_price'])) {
        wp_send_json_error('Missing price data.');
    }

    $calculated_price = sanitize_text_field($_POST['calculated_price']); // Sanitize input

    $response_data = [
        'calculated_price' => $calculated_price,
        'message' => 'Price fetched successfully.',
    ];

    wp_send_json_success($response_data);
}

add_action('wp_ajax_fetch_van_pricing_data', 'fetch_van_pricing_data');
add_action('wp_ajax_nopriv_fetch_van_pricing_data', 'fetch_van_pricing_data');




function send_price_email() {
    // Verify nonce
    if (!isset($_POST['nonce']) || !wp_verify_nonce($_POST['nonce'], 'man_and_van_nonce')) {
        wp_send_json_error('Invalid nonce.');
    }

    $form_data = $_POST['form_data'];
    
    $total_price = $_POST['total_price'];
     if (empty($total_price)) {
        die(); 
    }
    $user_email = sanitize_email($form_data['your-email']);
    
    $van_type = isset($form_data['van-option']) ? strtoupper($form_data['van-option']) : 'L'; // Default to 'L' if not set
    
    $pickup_date = isset($form_data['pickup-date']) ? $form_data['pickup-date'] : date('Y-m-d');
    $move_year = substr($pickup_date, 0, 4);
    $move_month = substr($pickup_date, 5, 2);
    $move_date = substr($pickup_date, 8, 2);
    
    $unique_number = sprintf('%04d', rand(0, 9999));
    
    $reference_number = "MV $van_type $move_year $move_month $move_date $unique_number";

    $message = "Reference Number: $reference_number\n\n";
    $message .= "Total Price: £$total_price\n";
   
    $message .= "Your name: " . ($form_data['your-name'] ?? "N/A") . "\n";
    $message .= "Your email: " . ($form_data['your-email'] ?? "N/A") . "\n";
    $message .= "Your phone: " . ($form_data['your-phone'] ?? "N/A") . "\n";
    $message .= "Your message: " . ($form_data['your-message'] ?? "N/A") . "\n\n";

    $message .= "Pickup location: " . ($form_data['pickup-location'] ?? "N/A") . "\n";
    $message .= "Destination location: " . ($form_data['destination-location'] ?? "N/A") . "\n";

    $message .= "Distance in miles: " . ($form_data['no-of-miles'] ?? "N/A") . "\n";
    $message .= "Estimated distance in time: " . ($form_data['estimated-time'] ?? "N/A") . "\n\n";
    if (!empty($form_data['stop-1'])) {
        $message .= "Stop 1 name: " . $form_data['stop-1'] . "\n";
    }
    
    if (!empty($form_data['stop-2'])) {
        $message .= "Stop 2 name: " . $form_data['stop-2'] . "\n";
    }
    
    if (!empty($form_data['stop-3'])) {
        $message .= "Stop 3 name: " . $form_data['stop-3'] . "\n";
    }
    
    if (!empty($form_data['stop-4'])) {
        $message .= "Stop 4 name: " . $form_data['stop-4'] . "\n";
    }
    $message .= "Pickup date: " . ($form_data['pickup-date'] ?? "N/A") . "\n";
    $message .= "Pickup time: " . ($form_data['pickup-time'] ?? "N/A") . "\n";
    $message .= "Property Type: " . ($form_data['apartment-type'] ?? "N/A") . "\n";
    $message .= "Pickup floor: " . (($form_data['pickup-floor'] == "0") ? "Ground Floor" : $form_data['pickup-floor']) . "\n";
    $message .= "Destination floor: " . (($form_data['destination-floor'] == "0") ? "Ground Floor" : $form_data['destination-floor']) . "\n";
    $message .= "Lift available: " . ($form_data['lift-available'] ?? "N/A") . "\n";
    $message .= "Ride in van: " . ($form_data['ride-in-van'] ?? "N/A") . "\n";
    $message .= "Loading time: " . ($form_data['loading-time'] ?? "N/A") . "\n\n";
    $message .= "If there are additional stairs on the day to those booked, these will be charges at £20 Per Floor/Per Hour. \n\n";
    
    $message .= "Agreements:\n";
    $message .= "- I will be charged for every extra 30 minutes, £30 for Luton Van, £25 for LWB, £15 for MWB, £10 for SWB\n";
    $message .= "- I might be charged for extra time if my move requires more time due to any reason.\n";
    $message .= "- I acknowledge that I have read and understood Man And Van Company Terms and Conditions. By ticking this box, I agree to be bound by the terms outlined therein.\n";
    $message .= "- I will need to pay for Parking, Congestion Charges, Tolls and any other Charges occurred during the trip.\n";

    $subject = "Your Price Estimate - $reference_number";
    $headers = ['Content-Type: text/plain; charset=UTF-8'];
    
    // Additional email to admin (optional)
    $admin_email = 'bookings@manandvancompany.com'; // List of admin emails

    $headers[] = 'Cc: ' . $admin_email;

    if (wp_mail($user_email, $subject, $message, $headers)) {
        wp_send_json_success('Email sent successfully.');
    } else {
        wp_send_json_error('Failed to send email.');
    }
}
add_action('wp_ajax_send_price_email', 'send_price_email');
add_action('wp_ajax_nopriv_send_price_email', 'send_price_email');


// WooCommerce AJAX price handler for 40% checkout
add_action('wp_ajax_process_custom_checkout', 'process_custom_checkout');
add_action('wp_ajax_nopriv_process_custom_checkout', 'process_custom_checkout');

function process_custom_checkout() {
    if (!isset($_POST['price']) || empty($_POST['price'])) {
        wp_send_json_error(['message' => 'Invalid price']);
    }

    $full_price = floatval($_POST['price']); 

    if ($full_price <= 0) {
        wp_send_json_error(['message' => 'Invalid price']);
    }

    // Calculate 40% of the price
    $discounted_price = $full_price * 0.40;

    $dummy_product_id = get_option('custom_checkout_product_id');

    if (!wc_get_product($dummy_product_id)) {
        wp_send_json_error(['message' => 'Invalid product ID']);
    }

    WC()->cart->empty_cart();

    $cart_item_key = WC()->cart->add_to_cart($dummy_product_id, 1, '', [], [
        'custom_price' => $discounted_price
    ]);

    if (!$cart_item_key) {
        wp_send_json_error(['message' => 'Failed to add item to cart']);
    }

    WC()->session->set('custom_checkout_price', $discounted_price);

    // Redirect to checkout
    wp_send_json_success(['redirect_url' => wc_get_checkout_url()]);
}


add_action('wp_ajax_process_full_checkout', 'process_full_checkout');
add_action('wp_ajax_nopriv_process_full_checkout', 'process_full_checkout');

function process_full_checkout() {
    if (!isset($_POST['price']) || empty($_POST['price'])) {
        wp_send_json_error(['message' => 'Invalid price']);
    }

    $full_price = floatval($_POST['price']); // Convert to float

    if ($full_price <= 0) {
        wp_send_json_error(['message' => 'Invalid price']);
    }

    $discounted_price = $full_price;

    $dummy_product_id = get_option('custom_checkout_product_id');

    if (!wc_get_product($dummy_product_id)) {
        wp_send_json_error(['message' => 'Invalid product ID']);
    }
    WC()->cart->empty_cart();

    $cart_item_key = WC()->cart->add_to_cart($dummy_product_id, 1, '', [], [
        'custom_price' => $discounted_price
    ]);

    if (!$cart_item_key) {
        wp_send_json_error(['message' => 'Failed to add item to cart']);
    }

    WC()->session->set('custom_checkout_price', $discounted_price);

    // Redirect to checkout
    wp_send_json_success(['redirect_url' => wc_get_checkout_url()]);
}


// Override cart price at checkout
add_action('woocommerce_before_calculate_totals', 'override_cart_price');

function override_cart_price($cart) {
    $custom_price = WC()->session->get('custom_checkout_price');

    if (!empty($custom_price) && $custom_price > 0) {
        foreach ($cart->get_cart() as $cart_item) {
            if (isset($cart_item['custom_price'])) {
                $cart_item['data']->set_price($custom_price);
            }
        }
    }
}