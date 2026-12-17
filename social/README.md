# Social media concept cards

Carousels and draft captions for LinkedIn and Instagram, generated from the lessons themselves, so a post always matches its lesson.

## Generate

```bash
npm run build                               # once, so the lesson catalog exists
npm run social                              # the 36 posts in series.json
npm run social -- --start=2027-01-04        # same, with dates (give the Monday the series starts)
npm run social -- --all                     # a carousel for every written lesson, no plan
```

Output goes to `social/out/` (not committed). Each post has its own folder:

| File | Use |
| --- | --- |
| `slide-1.png` … `slide-6.png` | 1080×1350 (4:5) carousel slides: cover, definition, why it matters, the Selenium/JUnit comparison, common mistakes, link to the lesson |
| `carousel.pdf` | The same slides as a PDF, for a LinkedIn document post |
| `linkedin.txt`, `instagram.txt` | Draft captions |
| `../plan.md` | The posting calendar for the whole series |

Slides that a lesson has no content for (for example no "Common mistakes" section) are left out, so some carousels are shorter.

## The series

`series.json` lists the posts: 12 weekly themes, three lessons each (Monday, Wednesday, Friday), in course order from "Why AI testing is different" to "Benchmarks and building your toolkit". Edit it to change the order, swap lessons or add weeks; any written lesson URL works.

## Before posting

- Read each caption. They are assembled from the lesson text and are a starting point, not final copy.
- Check the carousel on a phone: the text is sized for a feed, but very long definitions make dense slides.
- Lesson text changes update the cards the next time you run `npm run social`.
