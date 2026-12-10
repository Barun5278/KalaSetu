# Backend Dataset Provenance, Registry & Audit Reports

This directory stores the baseline seed CSVs alongside the verified data-expansion artifacts for the **2,147-record** KalaSetu catalog (INT396: Unsupervised Learning):

1. **`ipindia_gi_registry.json`**: **706** official GI entries (**408 Handicraft GIs**) extracted directly from IP India's Part A GI Register PDF (`acd84122-0241-40e2-ac65-131946fb7bb4.pdf`) for independent GI verification matching (not counted as product listings).
2. **`dataset_validation_report.json`** & **`ingestion_audit_log.json`**: Full verification, deduplication, category/state distributions, and image attribution audit across all **2,147** records (**1,818** `VERIFIED` from TRIFED Tribes India `1,172` + KSHDC Cauvery Emporium `651`, **329** `PARTIALLY_VERIFIED` including **324** original heritage seed records, **0** `UNVERIFIED`, **493** `VERIFIED_GI`).
3. **`benchmark_baseline_324.json`**, **`benchmark_after_2147.json`**, & **`kmeans_vs_minibatch_benchmark.json`**: Reproducible before-and-after ML & REST latency benchmarks.
4. **`real_artisan_handicrafts_dataset.csv`** & **`real_artisans_dataset.csv`**: Synchronized **2,147**-product (`27` columns with provenance) and **50**-guild CSV exports matching `artisan_market.db` and `data/KalaSetu_Real_Handicrafts_Dataset_2147.xlsx`.

Full documentation: 👉 [`docs/DATASET_SOURCES.md`](../../docs/DATASET_SOURCES.md)
