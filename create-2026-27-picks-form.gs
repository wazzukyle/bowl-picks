const SEASON_ID = "2026-27";
const GAME_COUNT = 44;
const FORM_ID_PROPERTY = "BOWL_PICKS_2026_27_FORM_ID";
const SHEET_ID_PROPERTY = "BOWL_PICKS_2026_27_SHEET_ID";
const BOWL_DATA_URL = "https://wazzukyle.github.io/bowl-picks/bowl-data.json";

function create2026_27PicksForm() {
  const properties = PropertiesService.getScriptProperties();
  const existingFormId = properties.getProperty(FORM_ID_PROPERTY);
  if (existingFormId) {
    const form = FormApp.openById(existingFormId);
    Logger.log(`Respondent URL: ${form.getPublishedUrl()}`);
    Logger.log(`Form editor URL: ${form.getEditUrl()}`);
    Logger.log(`Response spreadsheet URL: https://docs.google.com/spreadsheets/d/${properties.getProperty(SHEET_ID_PROPERTY)}/edit`);
    return;
  }

  const response = UrlFetchApp.fetch(`${BOWL_DATA_URL}?refresh=${Date.now()}`);
  if (response.getResponseCode() !== 200) {
    throw new Error(`Could not load bowl data (${response.getResponseCode()}).`);
  }

  const data = JSON.parse(response.getContentText());
  const season = data.seasons.find((item) => item.id === SEASON_ID);
  if (!season) {
    throw new Error(`Season ${SEASON_ID} was not found in bowl-data.json.`);
  }
  if (season.games.length !== GAME_COUNT) {
    throw new Error(`Expected ${GAME_COUNT} games for ${SEASON_ID}, found ${season.games.length}.`);
  }
  if (!season.participants.length) {
    throw new Error(`No participants were found for ${SEASON_ID}.`);
  }

  const games = season.games.map((game, index) => {
    if (game.number !== index + 1 || game.teams.length !== 2) {
      throw new Error(`Game ${index + 1} is missing a sequential number or two teams.`);
    }
    return `${game.number}. ${game.bowl}: ${game.teams[0]} vs ${game.teams[1]}`;
  });
  const wagers = Array.from({ length: GAME_COUNT }, (_, index) => String(index + 1));

  const form = FormApp.create("Bowl Picks 2026–27", true);
  form.setDescription(
    "Choose one team for each matchup, then assign each wager value from 1 to 44 exactly once. " +
    "Please submit one response and use its edit link if you need to make changes."
  );
  form.setRequireLogin(false);
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(true);
  form.setShowLinkToRespondAgain(false);
  form.setPublishingSummary(false);
  form.setProgressBar(true);
  form.setConfirmationMessage(
    "Your picks have been submitted. Save the response edit link if you need to make changes; " +
    "please edit your response rather than submitting another one."
  );

  form.addListItem()
    .setTitle("Participant")
    .setHelpText("Select your name.")
    .setChoiceValues(season.participants.map((participant) => participant.name))
    .setRequired(true);

  form.addGridItem()
    .setTitle("Team picks")
    .setHelpText("For each matchup, choose the first or second team listed.")
    .setRows(games)
    .setColumns(["First team", "Second team"])
    .setRequired(true);

  const wagerGrid = form.addGridItem()
    .setTitle("Wagers")
    .setHelpText("Assign one different wager to each game. Every value from 1 to 44 must be used once.")
    .setRows(games)
    .setColumns(wagers)
    .setRequired(true);
  wagerGrid.setValidation(
    FormApp.createGridValidation()
      .setHelpText("Each wager value can be used for only one game.")
      .requireLimitOneResponsePerColumn()
      .build()
  );

  const responseSheet = SpreadsheetApp.create("Bowl Picks 2026–27 Responses");
  form.setDestination(FormApp.DestinationType.SPREADSHEET, responseSheet.getId());
  form.setAcceptingResponses(true);
  properties.setProperties({
    [FORM_ID_PROPERTY]: form.getId(),
    [SHEET_ID_PROPERTY]: responseSheet.getId(),
  });

  Logger.log(`Respondent URL: ${form.getPublishedUrl()}`);
  Logger.log(`Form editor URL: ${form.getEditUrl()}`);
  Logger.log(`Response spreadsheet URL: ${responseSheet.getUrl()}`);
}
