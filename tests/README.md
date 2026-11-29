# Validation plan

Record compiler version, OS, architecture and commit. Run `nihil run examples/oop_smoke.nihil` and compare exact stdout to `expected/oop_smoke.txt`. Add separate negative probes for private field access, abstract instantiation, incompatible override signature and forbidden parent assignment; require nonzero compiler exit and relevant diagnostic. Verify invalid resource consumption leaves state unchanged. Add lifecycle tests for owner/component deletion and transfer before claiming composition coverage. No tests have been executed in this initial foundation.
