sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/mvc/XMLView",
  ],
  function (BaseController, JSONModel, XMLView) {
    "use strict";

    return BaseController.extend("zppe0021.controller.Item", {
      onInit: function () {
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteItem")
          .attachPatternMatched(this._onProductMatched, this);
      },
      _onProductMatched: function (oEvent) {
        this._para = oEvent.getParameter("arguments").para;
        this._POId = oEvent.getParameter("arguments").PO;
        this._Item = oEvent.getParameter("arguments").Item;
        this.Product = this.getOwnerComponent().getModel("Product").oData;
        const foundID = this.Product.findIndex(
          (element) => element.productionOrder == this._POId
        );
        // this.getView().bindElement("Product>/" + foundID);

        let viewName;
        let setTiltle;
        switch (this._Item) {
          case "GI":
            viewName = "zppe0021.view.Items.GI";
            setTiltle = "GI";
            break;
          case "GR":
            viewName = "zppe0021.view.Items.GR";
            setTiltle = "GR";
            break;
          case "Flushing":
            viewName = "zppe0021.view.Items.Flushing";
            setTiltle = "Flushing";
            break;
          case "DamageP":
            viewName = "zppe0021.view.Items.DamageP";
            setTiltle = "Damaged Package";
            break;
          case "TimeCon":
            viewName = "zppe0021.view.Items.TimeCon";
            setTiltle = "Time Confirmation";
            break;
        }

        // var getViewName = this.getView().byId("ItemView");
        // getViewName.setViewName(viewName);
        // console.log(getViewName.getViewName());

        var oContainerLayout = this.getView().byId("containerLayout");
        var sNestedViewName = viewName;

        XMLView.create({
          viewName: sNestedViewName,
        }).then(function (oNestedView) {
          oContainerLayout.removeAllContent();
          oContainerLayout.addContent(oNestedView);
          // oNestedView.byId("table").bindItems("Product>/" + foundID + "/Item");
          oNestedView.bindElement("Product>/" + foundID);
        });
        // this.getView().bindElement("Product>/" + foundID);

        var oModel = new JSONModel({
          title: setTiltle,
        });

        this.getView().setModel(oModel, "setName");
      },
    });
  }
);
