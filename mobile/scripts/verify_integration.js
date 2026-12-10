/**
 * Phase 5 Automated Integration Verification Script
 * 
 * Verifies live HTTP communication between the mobile client layer
 * and the running FastAPI backend server across all 10 endpoints.
 * 
 * Includes targeted cleanup of any test records created,
 * preserving expanded database integrity (2,147 products, 50 artisan guilds & cooperatives).
 */

const BASE_URL = process.env.API_BASE_URL || 'http://127.0.0.1:8000';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  bold: '\x1b[1m',
};

function pass(msg) {
  console.log(`${colors.green}✔ PASS:${colors.reset} ${msg}`);
}

function fail(msg, details) {
  console.error(`${colors.red}✘ FAIL:${colors.reset} ${msg}`);
  if (details) console.error(details);
  process.exit(1);
}

function info(msg) {
  console.log(`${colors.cyan}ℹ ${msg}${colors.reset}`);
}

async function fetchJson(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, options);
  const data = await response.json().catch(() => null);
  return { status: response.status, ok: response.ok, data };
}

async function runVerification() {
  console.log(`\n${colors.bold}================================================================${colors.reset}`);
  console.log(`${colors.bold}  Phase 5: Real Frontend-Backend Integration Verification Suite  ${colors.reset}`);
  console.log(`  Target Backend Host: ${colors.yellow}${BASE_URL}${colors.reset}`);
  console.log(`${colors.bold}================================================================\n${colors.reset}`);

  // Test 1: Health Check Endpoint
  info('Test 1: Health check endpoint (GET /api/health)');
  const health = await fetchJson('/api/health');
  if (health.status === 200 && health.data?.status === 'healthy') {
    pass(`Backend healthy: "${health.data.message}"`);
  } else {
    fail('Backend health check failed', health);
  }

  // Test 2: Products Listing & Pagination
  info('Test 2: Products catalog listing (GET /api/products?page=1&page_size=5)');
  const products = await fetchJson('/api/products?page=1&page_size=5');
  if (products.status === 200 && Array.isArray(products.data?.items) && products.data.items.length === 5) {
    pass(`Products retrieved successfully. Total catalog size: ${products.data.total}, pages: ${products.data.total_pages}`);
  } else {
    fail('Failed to retrieve paginated products', products);
  }

  // Test 3: Product Detail by ID
  info('Test 3: Single product detail (GET /api/products/1)');
  const prodDetail = await fetchJson('/api/products/1');
  if (prodDetail.status === 200 && prodDetail.data?.id === 1) {
    pass(`Product #1: "${prodDetail.data.name}" [${prodDetail.data.category}] - ₹${prodDetail.data.suggested_price}`);
  } else {
    fail('Failed to fetch product #1 detail', prodDetail);
  }

  // Test 4: Artisans Listing
  info('Test 4: Registered artisans listing (GET /api/artisans)');
  const artisans = await fetchJson('/api/artisans');
  if (artisans.status === 200 && Array.isArray(artisans.data) && artisans.data.length >= 27) {
    pass(`Artisans retrieved: ${artisans.data.length} master craftspeople active`);
  } else {
    fail('Failed to retrieve registered artisans', artisans);
  }

  // Test 5: Artisan Detail with Products
  info('Test 5: Artisan detail with linked products (GET /api/artisans/1)');
  const artisanDetail = await fetchJson('/api/artisans/1');
  if (artisanDetail.status === 200 && artisanDetail.data?.id === 1 && Array.isArray(artisanDetail.data?.products)) {
    pass(`Artisan #1: "${artisanDetail.data.name}" (${artisanDetail.data.location}) has ${artisanDetail.data.products.length} cataloged products`);
  } else {
    fail('Failed to fetch artisan #1 detail', artisanDetail);
  }

  // Test 6: Machine Learning Status
  info('Test 6: Machine learning model status (GET /api/ml/status)');
  const mlStatus = await fetchJson('/api/ml/status');
  if (mlStatus.status === 200 && mlStatus.data?.status === 'trained' && mlStatus.data?.artifacts_available === true) {
    pass(`ML Engine trained on ${mlStatus.data.sample_count} products with selected k=${mlStatus.data.selected_k}`);
  } else {
    fail('ML status check failed or models not trained', mlStatus);
  }

  // Test 7: K-Means Discovered Clusters
  info('Test 7: K-Means clusters (GET /api/ml/clusters)');
  const clusters = await fetchJson('/api/ml/clusters');
  if (clusters.status === 200 && Array.isArray(clusters.data?.clusters) && clusters.data.clusters.length > 0) {
    pass(`K-Means clusters: ${clusters.data.total_clusters} distinct clusters discovered`);
    clusters.data.clusters.forEach(c => {
      console.log(`     Cluster #${c.cluster_id}: ${c.product_count} items, Avg Price ₹${Math.round(c.price_statistics.average)}, Top Cat: ${c.top_categories[0]?.category || 'N/A'}`);
    });
  } else {
    fail('Failed to fetch ML clusters', clusters);
  }

  // Test 8: ML Evaluation Metrics
  info('Test 8: ML evaluation metrics (GET /api/ml/evaluation)');
  const evaluation = await fetchJson('/api/ml/evaluation');
  if (evaluation.status === 200 && typeof evaluation.data?.silhouette_score === 'number') {
    pass(`Evaluation: Silhouette Score = ${evaluation.data.silhouette_score.toFixed(4)}, Davies-Bouldin = ${evaluation.data.davies_bouldin_index.toFixed(4)}`);
  } else {
    fail('Failed to fetch ML evaluation metrics', evaluation);
  }

  // Test 9: TF-IDF Content-Based Similarity Recommendations
  info('Test 9: ML content-based similarity recommendations (GET /api/ml/similar/1?limit=3)');
  const similar = await fetchJson('/api/ml/similar/1?limit=3');
  if (similar.status === 200 && Array.isArray(similar.data?.recommendations) && similar.data.recommendations.length > 0) {
    pass(`TF-IDF recommendations for "${similar.data.source_product_name}":`);
    similar.data.recommendations.forEach((r, idx) => {
      console.log(`     ${idx + 1}. "${r.name}" [${r.category}] - Similarity: ${(r.similarity_score * 100).toFixed(1)}%`);
    });
  } else {
    fail('Failed to fetch similar product recommendations', similar);
  }

  // Test 10: Real Product Creation & Targeted Cleanup
  info('Test 10: Product creation with validation and targeted cleanup (POST /api/products)');
  const testPayload = {
    artisan_id: 1,
    name: "Automated Integration Test Pashmina Shawl",
    description: "Fine cashmere wool hand-spun integration test sample shawl for validation.",
    category: "Handloom textiles",
    material: "Cashmere Wool",
    dimensions: "200x70 cm",
    material_cost: 1200.0,
    labour_cost: 800.0,
    packaging_cost: 150.0,
    suggested_price: 2900.0,
    quantity: 2,
    location: "Srinagar, Jammu & Kashmir",
    language: "Hindi",
    tags: ["pashmina", "wool", "handwoven", "integration-test"],
    image_path: null,
    is_synthetic: false,
  };

  const createRes = await fetchJson('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testPayload),
  });

  if (createRes.status === 201 && createRes.data?.id) {
    const createdId = createRes.data.id;
    pass(`Product created successfully with ID ${createdId}: "${createRes.data.name}"`);

    // Clean up created test record
    info(`Cleaning up test record with targeted deletion (DELETE /api/products/${createdId})...`);
    const delRes = await fetchJson(`/api/products/${createdId}`, { method: 'DELETE' });
    if (delRes.status === 200) {
      pass(`Test record ID ${createdId} safely removed. Original dataset preserved.`);
    } else {
      console.warn(`${colors.yellow}Warning: Failed to delete test record ${createdId}${colors.reset}`, delRes);
    }
  } else {
    fail('Product creation endpoint failed', createRes);
  }

  // Test 11: Phase 6 Safe Product Image Upload
  info('Test 11: Product image upload (POST /api/cataloging/upload-image)');
  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );
  const formData = new FormData();
  formData.append('file', new Blob([pngBytes], { type: 'image/png' }), 'test_swatch.png');
  const uploadRes = await fetch(`${BASE_URL}/api/cataloging/upload-image`, {
    method: 'POST',
    body: formData,
  });
  const uploadData = await uploadRes.json();
  let uploadedPath = null;
  if (uploadRes.status === 201 && uploadData.filename) {
    uploadedPath = uploadData.relative_path;
    pass(`Image uploaded: ${uploadData.filename} (${uploadData.width}x${uploadData.height} px, ${uploadData.file_size_bytes} bytes)`);
  } else {
    fail('Image upload failed', { status: uploadRes.status, data: uploadData });
  }

  // Test 12: Phase 6 Pillow Image Enhancement
  info('Test 12: Image enhancement via Pillow (POST /api/cataloging/enhance-image)');
  const enhRes = await fetchJson('/api/cataloging/enhance-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_path: uploadedPath }),
  });
  if (enhRes.status === 200 && enhRes.data?.enhanced_path) {
    pass(`Image enhanced: operations applied: [${enhRes.data.operations_performed.join(', ')}]`);
  } else {
    fail('Image enhancement failed', enhRes);
  }

  // Test 13: Phase 6 Smart Catalog Description Generation
  info('Test 13: Smart catalog draft generation (POST /api/cataloging/generate-description)');
  const draftRes = await fetchJson('/api/cataloging/generate-description', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: "Tussar Silk Stole",
      category: "Handloom textiles",
      material: "Wild Tussar Silk",
      dimensions: "180x60 cm",
      location: "Bhagalpur, Bihar"
    }),
  });
  if (draftRes.status === 200 && draftRes.data?.suggested_title) {
    pass(`Draft generated: "${draftRes.data.suggested_title}" (Provider: ${draftRes.data.provider_status}, Model: ${draftRes.data.model_used})`);
  } else {
    fail('Draft generation failed', draftRes);
  }

  // Test 14: Phase 6 Multilingual Translation Endpoint
  info('Test 14: Multilingual translation endpoint (POST /api/cataloging/translate)');
  const transRes = await fetchJson('/api/cataloging/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: "Handcrafted wooden toy.",
      source_language: "en",
      target_language: "hi"
    }),
  });
  if (transRes.status === 200 && transRes.data?.provider_status) {
    pass(`Translation endpoint operational: Provider status is '${transRes.data.provider_status}' ("${transRes.data.message}")`);
  } else {
    fail('Translation endpoint failed', transRes);
  }

  // Test 15: Phase 6 Transparent Price Suggestion
  info('Test 15: Transparent price suggestion (POST /api/cataloging/suggest-price)');
  const priceRes = await fetchJson('/api/cataloging/suggest-price', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      material_cost: 450.0,
      labour_cost: 350.0,
      packaging_cost: 50.0,
      margin_percentage: 35.0
    }),
  });
  if (priceRes.status === 200 && priceRes.data?.suggested_price === 1147.50) {
    pass(`Pricing calculation verified: Base ₹${priceRes.data.base_cost} + ₹${priceRes.data.margin_amount} surplus = ₹${priceRes.data.suggested_price}`);
  } else {
    fail('Price suggestion calculation failed or incorrect', priceRes);
  }

  // Final Dataset Verification
  info('Final Check: Verifying expanded database integrity (GET /api/products?page=1&page_size=1)');
  const finalCheck = await fetchJson('/api/products?page=1&page_size=1');
  if (finalCheck.data?.total >= 2147) {
    pass(`Database integrity confirmed: ${finalCheck.data.total} verified & heritage products preserved.`);
  } else {
    fail(`Unexpected product total: ${finalCheck.data?.total}`, finalCheck);
  }

  console.log(`\n${colors.green}${colors.bold}================================================================${colors.reset}`);
  console.log(`${colors.green}${colors.bold}  All 15 Integration Tests (Phases 1-6) PASSED Successfully!     ${colors.reset}`);
  console.log(`${colors.green}${colors.bold}================================================================\n${colors.reset}`);
}

runVerification().catch(err => {
  console.error('Fatal error during integration verification:', err);
  process.exit(1);
});
