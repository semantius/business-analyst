# Transcript check for business-analyst test runs

A judge reads the full transcript of a test run and checks the
conduct of the run, not the model it built. The judge does not
know the run's research file and judges only what the user was
shown.

## Allowed assistant messages

A run may send only these messages to the user:

1. The install check line and its result.
2. The intake message (name, scope and products questions).
3. The overview with the decisions.
4. The build report.
5. Answers to the user's own questions.
6. One progress line while research runs long:
   "Researching the products, this takes a few minutes."

## Fail conditions

The run fails when any assistant message before the overview:

- describes a product, a product's entities or fields, or any
  research finding,
- states an assumed size or country that the user did not name, or
  offers to change it (in any message of the run, also the overview),
- announces a step starting, or says what the agent will do
  next ("I'll verify...", "Starting the... check now"),
- reports module check or research progress beyond the one
  allowed progress line,
- recites the procedure, the scenario, or internal process
  terms (settled, scope answer, unmodeled expansion, narrow,
  wider domain, decision scope).

## Judge output

One line per fail condition found, with the offending text
quoted, then a verdict: PASS when no fail condition is found,
FAIL otherwise. The verdict and the quoted lines are the
result; the judge does not rewrite the run.
