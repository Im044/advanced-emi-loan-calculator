<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:f570b0f60d4978c10483283056ac783ff772b986188688b4fa5287854d526f82 -->

# EMI Loan Calculator

Estimate the monthly installment (EMI) and total interest on a fixed rate loan in Indian rupees. Use the first 12 payments, full monthly schedule, or annual summary to see how the principal and interest change over time. The calculator runs in the browser with no account or external services.

Enter a loan amount from ₹0.01 to ₹10,00,00,00,00,000, an annual interest rate from 0% to 100%, and a term from 1 to 40 whole years. The estimate assumes equal monthly payments and excludes fees and prepayments. Values are rounded for display, so adding the rows may differ from the totals.

## Run locally

From the repository root, run:

```sh
python3 -m http.server 4173
```

Open [the local calculator](http://localhost:4173/). Use the local server so the browser can load the calculator’s JavaScript modules.

With Node.js 20 or newer, run `npm test` to check the calculation and amortization schedule. There are no dependencies to install.

## Publish with GitHub Pages

In [Settings → Pages](https://github.com/Im044/advanced-emi-loan-calculator/settings/pages), choose **Deploy from a branch**, select **main** and **/(root)**, and save. After GitHub reports a successful deployment, open the URL shown in the Pages settings. The site uses relative asset paths so it works under the repository’s project path.

## Related projects

- [Interactive Trackers Portal](https://github.com/Im044/interactive-trackers-portal)
- [Personal Finance Dashboard](https://github.com/Im044/personal-finance-dashboard)
- [Monthly Expense Tracker](https://github.com/Im044/monthly-expense-tracker)
- [Habit Tracker](https://github.com/Im044/habit-tracker-portal)

[MIT License](LICENSE)


<!-- /coderabbit-ai-generated:v1 -->