# Fahim Anzum

**AI researcher, data scientist and educator** · [Visit my website](https://anzumbivor.github.io/) · [Google Scholar](https://scholar.google.com/citations?user=gziajGcAAAAJ) · [LinkedIn](https://www.linkedin.com/in/anzumbivor/)

I study how we can tell whether an AI system’s explanation reflects the evidence behind its prediction. At the University of Calgary, I investigated this question through emotion recognition in social media posts. My applied work spans Canadian healthcare, energy and municipal planning.

[Research](https://anzumbivor.github.io/research.html) · [Projects](https://anzumbivor.github.io/projects.html) · [Publications](https://anzumbivor.github.io/publications.html) · [Teaching and experience](https://anzumbivor.github.io/experience.html)

## Explore the work

### [What drives an emotion prediction?](https://anzumbivor.github.io/xemorec.html)

Compare attention and Integrated Gradients on the same post in **xEmoRec**. See which parts of the post each method highlights and what happens to the model’s confidence when that evidence is removed.

The earlier studies show how [SSEL](https://anzumbivor.github.io/ssel.html) captures interpretable cues and how [EmoBlend Fusion](https://anzumbivor.github.io/emoblend.html) combines them with contextual predictions. Try the fusion slider to see how the balance affects performance.

### [Where and when do traffic incidents recur in Calgary?](https://anzumbivor.github.io/municipal.html#dashboard)

Explore **40,487 incident reports** in an interactive dashboard. Filter by year, quadrant, weekday or time of day to compare recurring locations and peak periods.

### [What shapes public trust in Canadian healthcare?](https://anzumbivor.github.io/healthcare.html)

Explore how sentiment and topic analysis revealed concerns about access to care, healthcare spending and relationships with providers.

---

<details>
<summary><strong>Run and maintain the website</strong></summary>

The site uses HTML, CSS and JavaScript on GitHub Pages. No build step is required.

From the repository root, start a local server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). The dashboard loads its CSV over HTTP, so preview it through the server.

- Edit the HTML files at the repository root to update page content. Keep shared navigation and footer links consistent across pages.
- Shared styles and page scripts live in [assets/css](assets/css/) and [assets/js](assets/js/).
- Find study figures in [assets/images](assets/images/) and editable thumbnails in [assets/images/research](assets/images/research/).
- The dashboard and download link share [the processed incident dataset](data/calgary-incidents.csv).

</details>
