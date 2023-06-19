/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"zppe002_1/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
