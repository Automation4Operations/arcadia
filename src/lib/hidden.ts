// Games taken off the site: they lead players to other sites, or are not suitable
// for families or adverts. Delete a line to bring that game back.
export const HIDDEN_SLUGS = [
  "3d-bus-parking-17233",
  "basketball-strike-1741",
  "blow-kings-21766",
  "city-runner-3d-io-21003",
  "do-not-fall-io-18759",
  "drifting-car-master",
  "dummy-world-cup-playgama",
  "evo-city-driving-10579",
  "final-fight-harbor-justice-87590",
  "halloween-football-championship-88545",
  "murder-io-5267",
  "obby-toilet-line",
  "paper-io-2-1191",
  "pedro-double-cross-87592",
  "project-void-86330",
  "shooter-zombie-survival-87536",
  "sniper-silent-ridge-87138",
  "steel-directive-city-zero-86779",
  "stickman-bow-clash",
  "stickman-climber-25189",
  "twerk-eat--run",
  "wormeat-io-30364",
];

/** For .not("slug", "in", HIDDEN_FILTER) on game queries */
export const HIDDEN_FILTER = `(${HIDDEN_SLUGS.join(",")})`;
