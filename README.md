# Fahim Anzum | Research and applied projects

Static portfolio for [anzumbivor.github.io](https://anzumbivor.github.io/). No build step, package installation or API keys are required.

## Publishing

Extract the archive and copy its contents into the existing GitHub Pages publishing directory. Keep `index.html`, `assets/` and `data/` together at that level. Keep the current publishing branch, directory and domain settings. Review the changes before committing. The included Google verification file belongs at the site root.

## Local preview

From the folder containing `index.html`, run the following with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local website](http://127.0.0.1:8000/). The dashboard fetches its CSV over HTTP, so opening a local HTML file directly can prevent the charts from loading.

## Editing guide

| Location | Purpose |
| --- | --- |
| `index.html` | Biography, social links, education and recent news |
| `research.html` | Research summaries, topic filters and thumbnail links |
| `ssel.html`, `emoblend.html`, `xemorec.html`, `responsible.html`, `healthcare.html` | Study details, evidence and bibliographies |
| `projects.html` | Applied project summaries and links |
| `municipal.html`, `geoscience.html`, `digital-trust.html` | Project details. Healthcare shares its page with Research. |
| `publications.html`, `experience.html` | Publication records by year and professional experience |
| `assets/css/` | Shared layout in base.css, article styles in content.css and dedicated page styles |
| `assets/js/` | Shared navigation and individual features named by function |
| `assets/images/research/` | Five editable SVG diagrams. Their bars and example post illustrate methods. Use the detail pages for measured results. |
| `assets/images/` | Portrait, project artwork and paper figures grouped by study |
| `data/calgary-incidents.csv` | Processed data for the Calgary dashboard |

Page filenames stay at the root to preserve existing links. Shared navigation and footer markup are present in each page so links work without JavaScript. Apply site-wide menu changes across all 13 pages.

### Adding a study

Copy a study section in `research.html`. Match the space-separated names in `data-tags` to the filter buttons' `data-area` values. Update both links, the SVG filename and the image description. Use a 300 by 212 viewBox for new diagrams.

### Updating results and records

Add publication articles to the appropriate year section. When adding a year, keep the section ID in the form `yr2026` and add its link in the year navigation. Update matching study bibliographies separately.

The dashboard reads the same file linked by the CSV download button. Keep the columns `year`, `quadrant`, `weekday`, `hour`, `month_start`, `time_period` and `incident_info`. If the date range changes, update the surrounding project text and initial counts.

Before publishing, test the research filters and thumbnails, search for a publication, move the fusion slider, switch attribution methods and reset the dashboard after filtering.
