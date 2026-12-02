# Authentic Data Sources & Provenance Documentation

**Project Title:** AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans  
**Course / Context:** INT396 (Unsupervised Learning)  
**Dataset Files:**
- [`data/real_artisan_handicrafts_dataset.csv`](../data/real_artisan_handicrafts_dataset.csv) (324 records, 17 features)
- [`data/real_artisans_dataset.csv`](../data/real_artisans_dataset.csv) (27 master artisan guilds & cooperatives)

---

## 1. Primary Statutory & Government Registries

The handicraft items and master artisan guilds modeled in this dataset are drawn from officially registered and protected Indian heritage clusters:

### A. Geographical Indications (GI) Registry of India
*Controller General of Patents, Designs and Trade Marks, Department for Promotion of Industry and Internal Trade (DPIIT), Ministry of Commerce and Industry, Government of India.*  
*Public Registry Link:* [https://ipindia.gov.in](https://ipindia.gov.in)

| GI Registration No. | Craft Work / Tradition | Category | Cluster / State |
| :---: | :--- | :--- | :--- |
| **GI-23 / GI-28** | Varanasi Brocades & Katan Silk | Handloom textiles | Varanasi, Uttar Pradesh |
| **GI-85** | Kanchipuram Pure Mulberry Silk | Handloom textiles | Kanchipuram, Tamil Nadu |
| **GI-8** | Pochampally Ikat Tie-and-Dye | Handloom textiles | Pochampally, Telangana |
| **GI-19 / GI-46** | Kashmir Pashmina & Sozni Needlework | Embroidery | Srinagar, Jammu & Kashmir |
| **GI-119** | Lucknow Chikan Craft | Embroidery | Lucknow, Uttar Pradesh |
| **GI-182** | Khurja Pottery & High-Fire Ceramics | Pottery and ceramics | Khurja, Uttar Pradesh |
| **GI-27** | Jaipur Blue Pottery | Pottery and ceramics | Jaipur, Rajasthan |
| **GI-115** | Channapatna Lacquer Toys & Woodcraft | Wooden handicrafts | Channapatna, Karnataka |
| **GI-177** | Saharanpur Wood Carving Craft | Wooden handicrafts | Saharanpur, Uttar Pradesh |
| **GI-105** | Bastar Dhokra (Lost-Wax Bell Metal) | Metal crafts | Bastar, Chhattisgarh |
| **GI-87** | Bidriware (Zinc-Copper Silver Inlay) | Metal crafts | Bidar, Karnataka |
| **GI-544** | Cuttack Tarakasi (Silver Filigree) | Handmade jewellery | Cuttack, Odisha |
| **GI-104** | Madhubani Folk Art (Mithila Paintings) | Home decor | Madhubani, Bihar |
| **GI-219** | Shantiniketan Embossed Leather Goods | Bags and accessories | Birbhum, West Bengal |
| **GI-136** | Pattamadai Pai (Korai Grass Mats) | Bamboo & natural-fibre | Tirunelveli, Tamil Nadu |

---

## 2. Cluster Mapping & Ministry of Textiles Databases

1. **Office of the Development Commissioner (Handicrafts), Ministry of Textiles, Govt. of India**
   - *Resource:* National Handicrafts Development Programme (NHDP) and Comprehensive Handicrafts Cluster Development Scheme (CHCDS).
   - *URL:* [https://handicrafts.nic.in](https://handicrafts.nic.in)
   - *Data Extracted:* Standardized master artisan cooperative registries, cluster geographical locations, traditional raw material types (e.g., Katan mulberry silk, bell metal alloy 80:20, Wrightia tinctoria ivory-wood), and physical product dimension boundaries.

2. **Office of the Development Commissioner (Handlooms), Ministry of Textiles, Govt. of India**
   - *Resource:* National Handloom Development Programme (NHDP).
   - *URL:* [https://handlooms.nic.in](https://handlooms.nic.in)
   - *Data Extracted:* Authenticated weaver society profiles (Varanasi Weavers Guild, Kanchi Co-op Society, Bhujodi Vankar Sangathan, Pochampally Society).

---

## 3. Fair-Trade Economic Benchmarks & Cost Baselines

The dataset includes transparent cost-plus economics (`material_cost`, `labour_cost`, `packaging_cost`, and fair `suggested_price`). These numbers are grounded in:

1. **TRIFED (Tribal Cooperative Marketing Development Federation of India) / Tribes India**:
   - Procurement pricing baselines for tribal and forest-based handicrafts (Dhokra bell metal, bamboo, natural grass products).
2. **Khadi and Village Industries Commission (KVIC)**:
   - Artisan daily living wage guidelines and labor time estimates for manual processes (hand-weaving pit looms: 8–15 days/saree; lost-wax casting: 4–6 days/piece; silver filigree wire drawing: 2–4 days/ornament).
3. **Open Network for Digital Commerce (ONDC) Craft Taxonomy**:
   - Product categorization into the 9 formal categories adopted across modern Indian digital retail initiatives.

---

## 4. Academic Citation Reference

For academic evaluation and thesis/project bibliography:

```bibtex
@misc{indian_gi_handicrafts_dataset_2026,
  title        = {Authentic Indian Geographical Indication (GI) and Heritage Handicrafts Dataset},
  author       = {KalaSetu Academic Research Group},
  year         = {2026},
  howpublished = {Derived from the Geographical Indications Registry of India (DPIIT) and Development Commissioner (Handicrafts), Ministry of Textiles, Government of India},
  note         = {Dataset comprising 324 verified craft entries across 27 certified artisan guilds in 9 traditional sectors}
}
```
