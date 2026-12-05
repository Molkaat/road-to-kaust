# Contributing

This repo is only useful if the dates are right. Deadlines move, pages get restructured, links rot. Help is welcome.

## The two rules

1. **Official sources only.** A link to `kaust.edu.sa` or a named official program site. Not a scholarship blog, not a LinkedIn screenshot, not a Telegram forward.
2. **Every claim gets a date.** When you add or fix something, update the **Last checked** line in that file to the date you verified it.

## What is most useful

- **A stale deadline or dead link.** Open an issue, or a PR that fixes the entry and the Last checked date
- **A program missing from the repo.** Include the official link, who is eligible, the funding, and the deadline
- **Your own experience.** If you did VSRP, a camp, or a degree at KAUST, that is firsthand knowledge this repo does not have. Open an issue and it gets added with credit to you

## What does not belong here

- Paid admissions consulting, referral links, or anything selling a service
- Personal data: do not post anyone's email, offer letter or application file but your own
- Unverified rumours about acceptance rates or "what they really want". If it cannot be sourced, it goes in a clearly labelled personal-experience section or not at all

## How to open a PR

1. Fork the repo
2. Edit the relevant file in `programs/`, `application/` or `FAQ.md`
3. Update that file's **Last checked** date
4. In the PR description, paste the official link you verified against

The aim is a reference where a student can find an accurate, sourced answer in minutes.

## No GitHub? No problem

You do not need an account, and you do not need to know git or markdown.

**Just send it in plain words.** A sentence is enough. "The AMS page moved" or "I did VSRP in 2024, here is what it was actually like." I will format it, check it against the official source, and show you the result before anything goes public.

| How | Best for |
|---|---|
| **Open an issue** and type into the boxes | Anyone with a GitHub account. The forms ask the questions for you, so there is nothing to format |
| **[The contribution form](https://docs.google.com/forms/d/e/1FAIpQLSdt19uPAbw7nN_CZ6rNCfBbxqVso9L3-qD54DRmdzIOP3w1UQ/viewform)** | No account, no sign-in, works on a phone. Two minutes |
| **Message me directly** | Anything you would rather not post publicly |

Credit is yours to choose: your name, anonymous, or none at all.

---

## Good first contributions

If you want to help but do not know where to start, any of these is genuinely useful and takes under thirty minutes:

1. **Re-verify one file.** Pick a file, open every official link in it, confirm the dates still match, and update its **Last checked** line
2. **Translate a page into Arabic, or fix one.** Every page has an Arabic twin under `ar/`. If you read Arabic, read one and open an issue with anything that is clumsy, wrong, or out of date against its English source
3. **Ask KAUST how old TOEFL scores are treated.** The scale changed in January 2026 and KAUST has not published a mapping. Email `admissions@kaust.edu.sa`, then add their answer with the date you received it
4. **Check whether the MEWC apply page has been updated.** It currently shows a deadline from 2019
5. **Write an experience report.** Use the [experience form](https://github.com/Molkaat/road-to-kaust/issues/new?template=01-experience.yml). Firsthand accounts of VSRP or a degree are the biggest gap in this repo

## For maintainers: the search index

The search box reads `assets/search-index.json`, a plain-text copy of every page. It is rebuilt from a built copy of the site, so after changing any page run:

```
bundle exec jekyll build
python3 assets/make_search_index.py _site
```

Commit the updated JSON with the page change. Nothing else is needed: search runs in the visitor's browser, with no server, key or tracking.
