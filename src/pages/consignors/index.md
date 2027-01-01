---
title: Consignors 101
seo_title: "Sell Kids Clothes & Toys | Consign at Orlando's Top Sale"
description: "Earn 65% selling your kids' gently used clothing, toys and baby gear at Boutique for a Week, Central Florida's top children's consignment sale in Casselberry, FL."
permalink: /consignors/
faq:
  - question: "What is a consignor at Boutique for a Week?"
    answer: "A Boutique For A Week Consignor is anyone who has a minimum of 10 items to sell (or fewer high dollar items totaling at least $30). You set the price, and we handle all the promotion and sales."
  - question: "How much do consignors earn at Boutique for a Week?"
    answer: "Consignors earn 65% of the selling price of every item they consign. You set your own prices and pick up your check at the end of sale week."
  - question: "How do I become a consignor?"
    answer: "You must obtain a Consignor number by completing the Online Consignor Registration on our website."
    include_item_entry_deadline: true
  - question: "Can consignors shop before the public sale?"
    answer: "Yes! Consignors get to shop during the Pre-Sale before we open to the public. Consignors may bring a spouse, grandparent, and/or children under 18 to shop during the Consignor Pre-Sale shopping time."
  - question: "What is a White Tag Consignor?"
    answer: "White Tag Consignors tag exclusively with white cardstock and donate all unsold items. In return, they can shop even earlier than classic Consignors during the Pre-Sale."
eleventyNavigation:
  key: "Consignors"
  order: 1
---

## What is a Consignor?

A _Boutique For A Week_ Consignor is anyone who has a minimum of 10 items to sell (or fewer "high dollar" items totaling at least $30). The more you consign the more money you can make. Plus you get to shop before we open to the public!

## Why choose to consign with _Boutique For A Week_?

* You earn 65% of the selling price of every item you consign.
* Thousands of shoppers look at your items in a week's time.
* _Boutique For A Week_ takes care of all the promotion, including on our website, on social media, and through TV, newspapers, radio, community updates, and children’s publications.
* You set the price of your items.
* At the end of the week, when the sale is done, you pick up your check!

{% comment %}
TODO: When consignor payouts switch to ACH, update this bullet and the FAQ above with the new payout details. Review Consignor Earnings, Pick Up, and Restocking Consignors for references to paper checks.
{% endcomment %}

## How do we compare?

* No hassle of listing then shipping with online stores
* Our buyers can see and touch your items and are able to make a quick decision to buy
* Local consignment stores determine your item's selling price and it can take weeks or even months to earn your money.
* Some stores pay only a fraction of what your items are worth. They might also turn down everything you bring in, even if it’s all in good condition.

## _Boutique For A Week_ does it all for you!

It's the easiest way to clean out your closets and earn extra money for those great quality clothes, toys, and equipment in just one week.

## How do I become a Consignor?

You must obtain a Consignor number by completing the [Online Consignor Registration](src/pages/register.md).
{% capture _consignors %}{% include sale/consignors.html %}{% endcapture %}{{ _consignors | markdownify }}
Please note: all items must be entered into our tagging system by {% include policy/tagging-deadline.html %}.

{% assign gp_role = "Consignors" %}{% assign gp_presale = "Consignor Pre-Sale" %}**{% include policy/guest-policy.html %}{% if site.sale_stage != '13_saturday' %} The [{{ site.dates.season_year }} Pre-Sale](/events/) is {{ site.dates.presale }}.{% endif %}**

{% if site.sale_stage != '13_saturday' %}
The [New and Expecting Moms Pre-Sale](src/pages/shoppers/first-time-moms.md) runs from {{ site.times.new_moms }}, and it’s our busiest shopping time. If you’d like more time to browse, try coming earlier in your shopping window. If you’re able to shop without the kids, you might find it easier to go at your own pace.
{% endif %}

**Your friends are invited to shop early at our [Friends of Consignors Pre-Sale](/events/){% if site.sale_stage != '13_saturday' %} ({{ site.dates.presale }}){% endif %}. You do not need to accompany them, but they will need to check in upon arrival and give us your name.**

**If you elect to tag exclusively with white cardstock and donate all of your items, you can shop even EARLIER! White Tag Consignors may begin shopping the Pre-Sale an hour earlier than classic Consignors. Read the [White Tag Consignors](src/pages/consignors/white-tag-consignors.md) page for more details.**

**Consignors are also invited to shop the 50% off sale early.{% if site.sale_stage != '13_saturday' %} Discount shopping starts {{ site.dates.restocking_ordinal }} for Consignors and Volunteers.{% endif %}**
