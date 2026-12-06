# How to alert on failed n8n workflow executions

Create an n8n workflow with an Error Trigger, set it as the Error Workflow of your other workflows, and post the failure details to an alert webhook.

Full explanation: [https://nguyenhaiminh.com/en/howto/alert-on-failed-n8n-workflow-executions](https://nguyenhaiminh.com/en/howto/alert-on-failed-n8n-workflow-executions)

## Files

- `workflow.json`: the code from the post, unchanged. n8n workflow JSON. The test checks its structure only; n8n is not run.
- `workflow.test.mjs`: tests.

## Use

Import workflow.json in n8n, set the alert URL, then pick this workflow as the Error Workflow in the settings of each workflow you want to watch.

## Test

From the repository root:

```
node --test "snippets/alert-on-failed-n8n-workflow-executions/*.test.*"
```
