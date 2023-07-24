sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/ui/layout/form/Form",
    "sap/ui/layout/form/FormContainer",
    "sap/ui/layout/form/FormElement",
    "sap/m/CustomListItem",
    "sap/ui/core/Fragment",
    "zppe0021/controller/GI/component/GIForm",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Label,
    Text,
    Input,
    Form,
    FormContainer,
    FormElement,
    CustomListItem,
    Fragment,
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
        this._PlantId = oEvent.getParameter("arguments").Plant;
        this._POId = oEvent.getParameter("arguments").PO;
        this._PCId = oEvent.getParameter("arguments").PC;
        // this._StroLoId = oEvent.getParameter("arguments").StroLo;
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
        // this.getView().setModel(this._oModel);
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
              console.log(data.results);

              oDataCopie = [...data.results];

              // console.log(data.results);
              var oModel = new JSONModel({
                title: "Batch",
                header: this._POId,
                ProductCode: this._PCId,
                ComponentList: oDataCopie,
                // StroageSlot: [],
              });

              this.getView().setModel(oModel, "GIBatch");
              // oData["ComponentListReserSet(ProductionOrder='110000000001',ProductCode='J000000001',StorageLocation='1001')"]

              var setPathDB =
                "ProductionOrder='" +
                this._POId +
                "',ProductCode='" +
                this._PCId +
                "',StorageLocation='" +
                this._PassDB.StorageLocation +
                "'";

              this.getView().bindElement(
                "/ComponentListReserSet(" + setPathDB + ")"
              );

              var oView = this.getView();
              this._StroageDialog = Fragment.load({
                id: this.createId("filterStroage"),
                name: "zppe0021.view.fragment.filterStorageLocation",
                controller: this,
              }).then(function (oDialog) {
                oView.addDependent(oDialog);
                return oDialog;
              });

              this._setBidingForm();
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
        var oFilter = [
          new Filter("ProductCode", "EQ", this._PassDB.ProductCode),
          new Filter("Plant", "EQ", this._PlantId),
        ];
        var getWorkCenter = this.fetchOdata("BatchHelpSet", oFilter);
        getWorkCenter
          .then(
            function (data) {
              console.log(data.results);
              // var oSlot = {
              //   StroageSlot: data.results,
              // };
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });
        // var formBatch = this.getView().byId("formBatch");

        //#application-zppe0021-display-component---GIBatch--formBatch-application-zppe0021-display-component---GIBatch--BatchList-0
        // debugger;
        // formBatch.setTitle("test");
        // var header = new sap.ui.core.Title({
        //   text: "oHeader",
        // });
        // formBatch.addContent(header);
        BatchList.unbindAggregation("items");
        BatchList.bindItems({
          path: "GIBatch>/ComponentList",
          factory: this.createCustomListItem.bind(this),
        });
      },
      createCustomListItem: function (sId, oContext) {
        var getFormat = this._setFormatForm(oContext);
        // console.log(getFormat);
        // Get the name and value from the context
        var sName = oContext.getProperty("DocDate");
        var sValue = oContext.getProperty("DocDate");
        var oLayout = new sap.ui.layout.form.ResponsiveGridLayout({
          labelSpanXL: 3,
          labelSpanL: 3,
          labelSpanM: 3,
          labelSpanS: 5,
          adjustLabelSpan: false,
          emptySpanXL: 4,
          emptySpanL: 4,
          emptySpanM: 4,
          emptySpanS: 0,
          columnsXL: 1,
          columnsL: 1,
          columnsM: 1,
        });
        // Create a Form control for each item
        var oForm = new Form({
          layout: oLayout,
          formContainers: getFormat,
          // [
          //   new FormContainer({
          //     title: new sap.ui.core.Title({ text: "Form Container Title" }),
          //     formElements: [
          //       new FormElement({
          //         label: new Label({ text: sName }),
          //         fields: [new Text({ text: sName })],
          //       }),
          //       new FormElement({
          //         label: new Label({ text: sName }),
          //         fields: [new Text({ text: sName })],
          //       }),
          //     ],
          //   }),
          //   getFormat,
          // ],
        });

        // Create a CustomListItem and set the form as its content
        var oCustomListItem = new CustomListItem({
          content: oForm,
        });

        return oCustomListItem;
      },
      _setFormatForm: function (oContext) {
        // console.log(oContext);
        var that = this;
        var MRPController = that._PassDB.MRPController;
        // var RequirementQty = that._PassDB.RequirementQty;
        // var WithdrawalQty = that._PassDB.WithdrawalQty;
        // var StorageLocation = that._PassDB.StorageLocation;
        // console.log(RequirementQty);
        var result = GIForm.findFormName(MRPController);
        var fElements = [];
        var fContainer, element;

        // console.log(result);
        Object.entries(result).forEach(([key, value]) => {
          if (value.header == "") {
            var FormEML = [];
            Object.entries(value.form).forEach(([keyForm, valueForm]) => {
              element = this._detectBidingID(valueForm, oContext);
              FormEML.push(element);
              // FormEML.push(
              //   new FormElement({
              //     label: new Label({ text: valueForm.label }),
              //     fields: [new Text({ text: valueForm.valueID })],
              //   })
              // );

              // fContainer = new FormContainer({
              //   formElements: [
              //     new FormElement({
              //       label: new Label({ text: valueForm.label }),
              //       fields: [new Text({ text: "sName" })],
              //     }),
              //     new FormElement({
              //       label: new Label({ text: "sName" }),
              //       fields: [new Text({ text: "sName" })],
              //     }),
              //   ],
              // });
            });
            fContainer = new FormContainer({
              formElements: FormEML,
            });
            // fElement.push(fContainer);
          } else {
            fContainer = new FormContainer({
              title: new sap.ui.core.Title({ text: value.header }),
              formElements: [
                new FormElement({
                  label: new Label({ text: "sName" }),
                  fields: [new Text({ text: "sName" })],
                }),
                new FormElement({
                  label: new Label({ text: "sName" }),
                  fields: [new Text({ text: "sName" })],
                }),
              ],
            });
          }
          fElements.push(fContainer);
        });
        // new FormElement({
        //   label: new Label({ text: sName }),
        //   fields: [new Text({ value: sValue })],
        // }),

        return fElements;
      },
      _detectBidingID: function (oValForm, oContext) {
        var result;
        // var that = this;
        switch (oValForm.valueID) {
          case "StorageLocation":
            var oInputHelp;
            var oInputHelp = new Input({
              showValueHelp: true,
              showSuggestion: true,
              suggestionItems: {
                path: "/SlocHelpSet",
                template: new sap.ui.core.Item({
                  text: "{StorageLocation}",
                }),
              },
              valueHelpRequest: this.onValueHelpRequest.bind(this),
              value: this._PassDB.StorageLocation,
            });

            result = new FormElement({
              label: new Label({ text: oValForm.label }),
              fields: [oInputHelp],
            });
            break;
          case "Batch":
            var getBatch = oContext.getProperty("Batch");
            if (getBatch.length == 0) {
              console.log(false);
              // console.log(that._PlantId);
              // var oFilter2 = [new Filter("Plant", "EQ", that._PlantId)];
              // var getStroage = that.fetchOdata("SlocHelpSet", oFilter2);
              // getStroage
              //   .then(
              //     function (data) {
              //       console.log(data);
              //     }.bind(that)
              //   )
              //   .catch(function (oError) {
              //     alert(oError);
              //   });
            } else {
              // console.log(that._PlantId);
              // var oFilter2 = [new Filter("Plant", "EQ", that._PlantId)];
              // var getStroage = that.fetchOdata("SlocHelpSet", oFilter2);
              // getStroage
              //   .then(
              //     function (data) {
              //       console.log(data);
              //     }.bind(that)
              //   )
              //   .catch(function (oError) {
              //     alert(oError);
              //   });

              console.log(true);
              // var oFilter = [new Filter("Plant", "EQ", this._PlantId)];
              // var getStroage = this.fetchOdata("SlocHelpSet", oFilter);
              // getStroage
              //   .then(
              //     function (data) {
              //       console.log(data);
              //     }.bind(this)
              //   )
              //   .catch(function (oError) {
              //     alert(oError);
              //   });
            }
            // result = new FormElement({
            //   label: new Label({ text: oValForm.label }),
            //   fields: [new Text({ text: this._PassDB.StorageLocation })],
            // })
            break;
          case "RequirementQty":
            result = new FormElement({
              label: new Label({ text: oValForm.label }),
              fields: [
                new Input({
                  value: this._PassDB.RequirementQty,
                  editable: false,
                  description: this._PassDB.Unit,
                  fieldWidth: "60%",
                }),
              ],
            });

            break;
          case "WithdrawalQty":
            result = new FormElement({
              label: new Label({ text: oValForm.label }),
              fields: [
                new Input({
                  value: this._PassDB.WithdrawalQty,
                  editable: false,
                  description: this._PassDB.Unit,
                  fieldWidth: "60%",
                }),
              ],
            });

            break;
          case "EntryQty":
            result = new FormElement({
              label: new Label({ text: oValForm.label }),
              fields: [
                new Input({
                  value: "",
                  editable: true,
                }),
              ],
            });
            break;
          case "Remark":
            result = new FormElement({
              label: new Label({ text: oValForm.label }),
              fields: [
                new Input({
                  value: "",
                  editable: true,
                }),
              ],
            });
            break;
        }
        return result;
      },
      onValueHelpRequest: function (oEvent) {
        this.setInputbyID = oEvent.getSource();
        var sInputValue = oEvent.getSource().getValue();
        var that = this;
        this._StroageDialog.then(function (oDialog) {
          oDialog
            .getBinding("items")
            .filter([new Filter("Plant", FilterOperator.EQ, that._PlantId)]);
          oDialog.open(sInputValue);
        });
      },
      _onLocationSearch: function (oEvent) {
        var sValue = oEvent.getParameter("value");
        var oFilter = new Filter(
          "StorageLocation",
          FilterOperator.Contains,
          sValue
        );
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter([oFilter]);
      },

      _onLocationConfirm: function (oEvent) {
        var oSelectedItem = oEvent.getParameter("selectedContexts")[0];
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        this.setInputbyID.setValue(
          oSelectedItem.getProperty("StorageLocation")
        );
        // Fragment.byId(
        //   this.createId("addPoFragment"),
        //   "ProductCodeIuput"
        // ).setValue(oSelectedItem.getProperty("ProductCode"));
        // console.log(this.setInputID);
        // this.getView()
        //   .byId(this.setInputID)
        //   .setValue(oSelectedItem.getProperty("StorageLocation"));
      },
    });
  }
);
