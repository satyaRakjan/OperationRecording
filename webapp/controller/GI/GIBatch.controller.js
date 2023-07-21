sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Label",
    "sap/m/Text",
    "sap/ui/layout/form/Form",
    "sap/ui/layout/form/FormContainer",
    "sap/ui/layout/form/FormElement",
    "sap/m/CustomListItem",
    "zppe0021/controller/GI/component/GIForm",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Label,
    Text,
    Form,
    FormContainer,
    FormElement,
    CustomListItem,
    GIForm
  ) {
    "use strict";

    return BaseController.extend("zppe0021.controller.GI.GIBatch", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteGIBatch")
          .attachPatternMatched(this._onProductMatched, this);
      },
      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._PCId = oEvent.getParameter("arguments").PC;
        this._PassDB = this.getOwnerComponent()
          .getModel("GIModel")
          .getProperty("/component");

        this._refreshView();
        // this.foundID = this.Product.findIndex(
        //   (element) => element.productionOrder == this._POId
        // );
        // this.foundItemID = this.Product[this.foundID].Item.findIndex(
        //   (element) => element.ItemNo == this._ItemNo
        // );
        // let viewName;
        // let setTiltle;
        // switch (this._Item) {
        //   case "GI":
        //     viewName = "zppe0021.view.ItemsDetail.DetailGI";
        //     setTiltle = "GI";
        //     this._FormName = "GIForm";
        //     break;
        //   case "GR":
        //     viewName = "zppe0021.view.ItemsDetail.DetailGR";
        //     setTiltle = "GR";
        //     this._FormName = "GRForm";
        //     break;
        //   case "Flushing":
        //     viewName = "zppe0021.view.ItemsDetail.DetailFlushing";
        //     setTiltle = "Flushing";
        //     break;
        //   case "DamageP":
        //     viewName = "zppe0021.view.ItemsDetail.DetailDamageP";
        //     setTiltle = "Damaged Package";
        //     break;
        //   case "TimeCon":
        //     viewName = "zppe0021.view.ItemsDetail.DetailTimeCon";
        //     setTiltle = "Time Confirmation";
        //     break;
        // }

        // var oContainerLayout = this.getView().byId("containerLayoutDetail");
        // var sNestedViewName = viewName;
        // var that = this;
        // XMLView.create({
        //   viewName: sNestedViewName,
        // }).then(function (oNestedView) {
        //   oContainerLayout.removeAllContent();
        //   oContainerLayout.addContent(oNestedView);
        //   oNestedView.bindElement(
        //     "Product>/" + that.foundID + "/Item/" + that.foundItemID
        //   );
        //   var edit = false;
        //   if (that._Item == "GI") {
        //     that._bidingForm(oNestedView.byId("formGI"), edit);
        //   }
        //   if (that._Item == "GR") {
        //     that._bidingForm(oNestedView.byId("formGR"), edit);
        //   }
        // });
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "01"),
          new Filter("Material", "EQ", this._PCId),
        ];
        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var oDataCopie = [];
        getOdata
          .then(
            function (data) {
              if (data.results.length > 0) {
                console.log(data.results);
                oDataCopie = [...data.results];

                // console.log(data.results);
                var oModel = new JSONModel({
                  title: "Batch",
                  header: this._POId,
                  ProductCode: this._PCId,
                  ComponentList: oDataCopie,
                });

                this.getView().setModel(oModel, "GIBatch");
                // oData["ComponentListReserSet(ProductionOrder='110000000001',ProductCode='J000000001',StorageLocation='1001')"]

                var setPathDB =
                  "ProductionOrder='" +
                  this._POId +
                  "',ProductCode='" +
                  this._PCId +
                  "',StorageLocation='" +
                  this._PassDB.StorLo +
                  "'";

                this.getView().bindElement(
                  "/ComponentListReserSet(" + setPathDB + ")"
                );
                this._setBidingForm();
              }
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        // const pathString = formattedFilters.join(",");
        // console.log(pathString);
        // this.getView().bindElement("/ZPPE002LogSet('" + pathString + "')");
        // console.log(this._oModel);
      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            success: (oData) => {
              resolve(oData);
            },
            error: (oError) => {
              reject(oError);
            },
          });
        });
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("Product");
        var getItem = oCell.getModel().getProperty(oCell.getPath());

        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.publish("SubItem", "getItem", {
          ItemNo: getItem.ItemNo,
        });
      },
      _handleAdd: function () {
        if (!this.oMPDialog) {
          this.oMPDialog = this.loadFragment({
            id: this.createId("addPoFragment"),
            name: "zppe0021.view.fragment.addPo",
            autoPrefixId: false,
          });
        }
        this.oMPDialog.then(
          function (oDialog) {
            this.oDialog = oDialog;
            this.oDialog.open();
          }.bind(this)
        );
      },
      _setBidingForm: function () {
        var BatchList = this.getView().byId("BatchList");
        var formBatch = this.getView().byId("formBatch");

        //#application-zppe0021-display-component---GIBatch--formBatch-application-zppe0021-display-component---GIBatch--BatchList-0
        // debugger;
        // formBatch.setTitle("test");
        // var header = new sap.ui.core.Title({
        //   text: "oHeader",
        // });
        // formBatch.addContent(header);
        BatchList.bindItems({
          path: "GIBatch>/ComponentList",
          factory: this.createCustomListItem.bind(this),
        });
      },
      createCustomListItem: function (sId, oContext) {
        var getFormat = this._setFormatForm(oContext);
        console.log(getFormat);
        // Get the name and value from the context
        var sName = oContext.getProperty("DocDate");
        var sValue = oContext.getProperty("DocDate");

        // Create a Form control for each item
        var oForm = new Form({
          layout: new sap.ui.layout.form.ResponsiveGridLayout(),
          formContainers: [
            new FormContainer({
              formElements: [
                new FormElement({
                  title: new sap.ui.core.Title({ text: "sName" }),
                  label: new Label({ text: sName }),
                  fields: [new Text({ value: sValue })],
                }),
              ],
            }),
          ],
        });

        // Create a CustomListItem and set the form as its content
        var oCustomListItem = new CustomListItem({
          content: oForm,
        });

        return oCustomListItem;
      },
      _setFormatForm: function (oContext) {
        console.log(oContext);
        var that = this;
        var checkMRP = that._PassDB.MRP;

        var result = GIForm.findFormName(checkMRP);
        var fElement = [];
        Object.entries(result).forEach(([key, value]) => {
          if (value.header !== "") {
          } else {
            var header = new FormElement({
              label: sap.ui.core.Title({
                text: value.header,
              }),
            });
            fElement.push(header);
          }
        });
        // new FormElement({
        //   label: new Label({ text: sName }),
        //   fields: [new Text({ value: sValue })],
        // }),
        console.log(result);

        return 0;
      },
      _onSearchTable: function (oEvent) {
        var aFilters = [];
        var sQuery = oEvent.getSource().getValue();
        if (sQuery && sQuery.length > 0) {
          var filter = new Filter(
            "productionOrder",
            FilterOperator.Contains,
            sQuery
          );
          aFilters.push(filter);
        }

        // update list binding
        var oElementTable = sap.ui.core.Fragment.byId(
          this.createId("addPoFragment"),
          "_addPotable"
        );
        var oBinding = oElementTable.getBinding("items");
        oBinding.filter(aFilters);
      },
      _onCancelButtonPress: function () {
        this.oDialog.close();
      },
      _onAddComponent: function () {
        this.oDialog.close();
      },
      _onCloseDialog: function () {
        this.oDialog.close();
      },
    });
  }
);
