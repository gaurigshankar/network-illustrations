# External telecom-architect review of T033 (Codex, 2026-12-06)

Verbatim Codex output on the first draft. Limits: AI model, no web access; its standards links and clause numbers were not opened by us.

**Verdict: FIX FIRST.** The current narration makes network slices sound uniformly isolated, always end-to-end, and defined by five mandatory stages. None is generally true.

| Claim | Review |
|---|---|
| c01 | Mostly right, but “independent” overstates isolation. Slices can share network functions and resources; isolation is a design/SLA choice. |
| c02 | Wrong as written. A slice is not necessarily dedicated to one application, fully isolated, or end-to-end to the application. |
| c03 | Misleading. It is not necessarily a partition of *all* data-path resources, nor primarily “for specific phones.” A slice provides defined capabilities/characteristics for UEs/services and may use shared or dedicated resources. |
| c04 | Wrong. The five stages are not a 3GPP-required slice model. A lane ending at stage three may validly depict a network-slice subnet or a non-end-to-end service scope; it is not “not a slice.” |
| c05 | Incomplete. TS 23.501 defines architecture/concepts; TS 24.501 defines UE NAS signalling; TS 23.502 specifies procedures. AMF makes/accesses selection decisions with NSSF assistance under subscription and operator policy. |
| c06 | Too broad. Vendors/operators choose realization, but 3GPP also standardizes management concepts and models (notably TS 28.530 and related SA5 specifications). GSMA GST/NEST expresses requirements/templates; it is not a construction recipe. |

**Exact replacement narration**

- **b01:** “One physical 5G infrastructure can support several logical networks, called network slices.”
- **b02:** “A slice provides chosen network capabilities and characteristics; its resources may be shared or dedicated, so its isolation is an operator and service commitment, not automatic.”
- **b03:** “A UE requests slice identifiers in an NSSAI, the AMF—assisted by the NSSF and policy—selects what is allowed, while DNN selects the data network and QoS flows with 5QI define per-session packet treatment.”
- **b04:** “An end-to-end slice service may coordinate RAN, core, transport and edge domains, but these five drawing stages are not mandatory: a shorter lane can be a valid slice subnet, just not an end-to-end service.”
- **b05:** “3GPP standardizes slice architecture, selection signalling and management models; providers choose the deployment details, while GSMA GST and NEST express the required slice characteristics.”

Diagram changes required: rename the five boxes as an **illustrative service path**, not mandatory slice stages; change “Stops early: not a slice” to “Slice subnet: not an end-to-end service”; remove the universal “isolated” title. “Edge service” especially is not necessarily part of a 3GPP network slice—the application/data network can be outside the operator’s slice scope.

Key distinctions that should be retained in review notes:

- **S-NSSAI** is a slice-selection identifier (SST plus optional SD); **NSSAI** is a set of such identifiers. It is not synonymous with a unique physical resource set.
- **QoS flow/5QI** is packet-level QoS within a PDU session; it is not a slice. **DNN** identifies the target data network; it is neither a slice nor a QoS flow.
- A **private network** (SNPN or PNI-NPN) is a deployment/access model, not a synonym for slicing; it may use slices.
- RAN and transport can participate in slice delivery, but their resource-partition and isolation mechanisms are operator/vendor/domain specific. Transport is not fully constructed by 3GPP; TS 28.530 anticipates coordination with its management system.

Sources: [3GPP TS 23.501, clause 5.15](https://www.etsi.org/deliver/etsi_ts/123500_123599/123501/18.06.00_60/ts_123501v180600p.pdf), [3GPP TS 24.501, clause 4.6.2.1](https://itecspec.com/3gpp/24.501/s/4.6.2.1), [3GPP TS 28.530 scope and slice-subnet concepts](https://standards.iteh.ai/catalog/standards/etsi/3eec36f3-c48d-4e03-8326-7e342056fd70/etsi-ts-128-530-v19-0-0-2025-09), and [GSMA NG.116 GST/NEST](https://www.gsma.com/newsroom/wp-content/uploads/NG.116-v7.0-1.pdf#page=11).

I would cite TS 23.502 explicitly for the selection procedures in the research file. I have not verified a precise RAN-specific clause for the proposed visual resource-partition behaviour, so that should not be asserted as a standards-mandated mechanism.
---

## Triage (Claude, 2026-12-06)

Taken: the isolated, always-end-to-end, five-stage and one-application claims removed; three illustrative domains (RAN, transport, core) taken from the ShareTechnote text; "can be tailored" hedge; 3GPP described as defining selection and, per the source, management and orchestration. Scene caption "Each slice runs end to end" changed to "Slices span the domains".

Not added (expert-only, no quotable source here): NSSAI/S-NSSAI (SST, SD), AMF and NSSF selection, DNN vs 5QI vs slice, SNPN/PNI-NPN private networks, TS 23.502, TS 28.530 management models, GSMA GST/NEST. The description says S-NSSAI/NSSAI, AMF and NSSF selection, DNN, 5QI and private networks are not covered. Codex's links and clauses were not opened.

Limit: single AI review; sources are Wikipedia plus one tutorial.
