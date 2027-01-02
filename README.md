<img width="870" height="1017" alt="image" src="https://github.com/user-attachments/assets/2e38c526-5b96-48eb-aa37-fd47a9156463" />

[![Project Demo on YouTube](https://youtube.com)](https://youtu.be/YxLVIlCa6gQ)

# NeoSpot

A research prototype that screens a close-up of newborn skin for signs that a bilirubin test is needed. It runs in the browser.

**Live demo:** https://deepeshcodes.github.io/neospot/

**Devpost:** https://devpost.com/software/neospot

> **Not a medical device and not a diagnosis.** It misses some cases. If you are worried about a baby, see a clinician, whatever the app says.

Built by team OneCure for HackTheCure (Disease Detection & Prevention; Maternal, Child & Reproductive Health).


## The problem
Newborn jaundice is usually harmless, but severe cases can cause brain damage or death. A modelling study estimated 114,100 avoidable neonatal deaths in 2010 from Rh disease and extreme jaundice combined [1]. The burden is significant in low- and middle-income countries [2]. Jaundice can be hard to see, especially on darker skin [3].

## What it does
- Asks about danger signs first. Any ticked sign shows an urgent warning, whatever the model says.
- Runs basic photo checks: too dark, too bright, not skin-like, or possibly blurry.
- Flags a photo for a bilirubin test, or reports no strong sign (which does not rule out jaundice).
- Shows a heatmap of the areas that raised the score.
- Offers English and French (the French has not yet been reviewed by a fluent speaker).
- Analyses photos on the device. The app does not upload or save them.
- Is designed to work offline after the first successful load.

## How it works
- **Data:** NeoJaundice [4], 2,235 photos of 745 infants from one hospital in Xuzhou, China, CC0. Positive means total serum bilirubin above 12.9 mg/dL. This is the dataset's label, not a treatment guideline.
- **Split:** 70/15/15 by infant, so no baby appears in two sets.
- **Preprocessing:** the skin window inside the colour card is found automatically and cropped.
- **Model:** MobileNetV3-Small pretrained on ImageNet, with one linear output layer. The heatmap is a class activation map.
- **Threshold:** chosen on the validation set, aiming for at least 90% sensitivity.
- **App:** ONNX Runtime Web, hosted on GitHub Pages.

## Results
Held-out test set: 336 photos from 112 infants, scored per photo.

| Measure | Result |
|---|---|
| AUC | 0.858 (95% CI 0.803 to 0.908, resampled by infant) |
| Sensitivity | 89.4% (126 of 141) |
| Specificity | 60.0% (117 of 195) |
| Accuracy | 72.3% |
| Threshold | 0.33 |

It **missed 15** high-bilirubin photos and **falsely flagged 78** others.

![Confusion matrix](images/confusion_matrix.png)
![Heatmap examples](images/heatmaps.png)

### Background check
We trained a second model the same way, with the skin window hidden. It scored **0.675 AUC** on the test set, where 0.5 is guessing. The card and surroundings therefore carry some information about the label, possibly from lighting or how photos were taken. The skin model may rely partly on similar clues. We have not ruled this out.

## Limitations
- One hospital, one country. No external validation.
- Training photos used a colour card. The app is used without one, and **performance on home photos is unknown**. The results above do not measure it.
- Performance across skin tones was not measured.
- Skin only. Eyes are not analysed.
- The score is not a probability.
- The heatmap does not show that a prediction is correct.
- The photo checks cannot detect every lighting problem.
- No testing with parents or health workers yet.

## Run it
**App:** `cd docs && python -m http.server 8000`, then open http://localhost:8000. The first load needs internet.

**Training:** open `neospot_training.ipynb` in Google Colab with a T4 GPU and choose Run all.

## Privacy and ethics
No accounts or analytics. Do not add real patient photos to this repository. Real use would need clinical validation, testing across skin tones and phones, and regulatory review.

## Related work
Smartphone jaundice screening is not new: BiliCam [5], neoSCB [6] and Picterus [7] have been studied clinically, and NeoCare AI [8] is a public project using the same dataset. NeoSpot is not more accurate or better validated than the clinical tools. It is a small, open, in-browser prototype that reports its own background check.

## Future work
External validation, home-photo testing, skin-tone analysis, and a supervised pilot with community health workers after ethics approval.

## References
1. Bhutani et al. *Pediatric Research*, 2013. https://pubmed.ncbi.nlm.nih.gov/24366465/
2. Slusher et al. *BMJ Paediatrics Open*, 2017. https://bmjpaedsopen.bmj.com/content/1/1/e000105
3. CDC, jaundice information for families (archived). https://archive.cdc.gov/www_cdc_gov/ncbddd/jaundice/families.html
4. NeoJaundice dataset. https://springernature.figshare.com/articles/dataset/NeoJaundice_Neonatal_Jaundice_Evaluation_in_Demographic_Images/22302559
5. BiliCam. *Pediatrics*, 2017. https://pmc.ncbi.nlm.nih.gov/articles/PMC5574723
6. neoSCB validation. *Pediatrics*, 2022. https://discovery.ucl.ac.uk/10149705/1/PEDIATRICS-2021-053600v4-Enweronu-Laryea.pdf
7. Aune et al. *BMJ Paediatrics Open*, 2025. https://bmjpaedsopen.bmj.com/content/9/1/e002242.full
8. NeoCare AI. https://github.com/zainabbutt27/neocare-ai

## Credits
Libraries: PyTorch, torchvision, google colab, scikit-learn, SciPy, ONNX Runtime. MIT license.
