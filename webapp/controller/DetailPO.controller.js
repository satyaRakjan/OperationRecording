sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
  ],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel, Filter, MessageBox, Fragment) {
    "use strict";

    return Controller.extend("zppe0021.controller.DetailPO", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this._AttachModel = this.getOwnerComponent().getModel("API_CV_ATTACHMENT_SRV1");
        var oModel = new JSONModel({
          ProductionOrder: "",
          attachList: [],
          Manufacture: "",
          Expiration: "",
        });
        this.getView().setModel(oModel, "DetailPo");
        // this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter.getRoute("RouteDetailPO").attachPatternMatched(this._onProductMatched, this);
        var oView = this.getView();
        this._attachFile = Fragment.load({
          id: this.createId("addAttachFile"),
          name: "zppe0021.view.fragment.attachFile",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._pQuickView = Fragment.load({
          id: this.createId("BomText"),
          name: "zppe0021.view.fragment.BomTextPopover",
          controller: this
        }).then(function (oQuickView) {
          oView.addDependent(oQuickView);
          return oQuickView;
        });


        // var url = "/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/AttachmentContentSet(DocumentInfoRecordDocType='" + val.DocumentInfoRecordDocType + "',DocumentInfoRecordDocNumber='" + val.DocumentInfoRecordDocNumber + "',DocumentInfoRecordDocPart='" + val.DocumentInfoRecordDocPart + "',DocumentInfoRecordDocVersion='" + val.DocumentInfoRecordDocVersion + "',LogicalDocument='" + val.LogicalDocument + "',ArchiveDocumentID='" + val.ArchiveDocumentID + "',LinkedSAPObjectKey='" + val.LinkedSAPObjectKey + "',BusinessObjectTypeName='" + val.BusinessObjectTypeName + "')/$value";

      },
      _onProductMatched: async function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._PassDB = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");

        this._ListPO = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ProductionOrderList");
        var oModel = this.getView().getModel("DetailPo");
        oModel.setProperty("/ProductionOrder", this._PassDB);
        this._HeaderPage = this.getView().byId("DetailPO");
        this._HeaderPage.setBusy(true)
        var geBatchChar = await new Promise((resolve, reject) => {
          var setPath =
            "/BatchCharSet(ProductCode='" +
            this._PassDB.ProductCode +
            "',Batch='" +
            this._PassDB.BatchNo +
            "')";
          console.log(setPath);
          this._oModel.read(setPath, {
            method: "GET",
            success: (oData) => {
              console.log(oData);
              resolve(oData);
            },
            error: (oError) => {
              console.log(oError);
              reject("");
            },
          });
        });
        this._PassDB["Manufacture"] = geBatchChar.Manufacture;
        this._PassDB["Expiration"] = geBatchChar.Expiration;
        oModel.setProperty("/Manufacture", geBatchChar.Manufacture);
        oModel.setProperty("/Expiration", geBatchChar.Expiration);
        oModel.setProperty("/ProductionOrder", this._PassDB);
        oModel.refresh(true)

        if (this._PassDB.OrderType === "FL01") {
          this._CalWeight(oModel);


        } else {
          this._HeaderPage.setBusy(false)
        }
      },
      _CalWeight: async function (sModel) {
        var CalWeightSet = await this.fetchOdata("CalWeightSet", [
          new Filter("Division", "EQ", this._PassDB.Division),
          new Filter("Plant", "EQ", this._Plant),
          new Filter("OrderType", "EQ", this._PassDB.OrderType),
        ]);
        var weightPerUnit = 0.000;
        var weightLower = 0.000;
        var weightHigher = 0.000;
        // var foundCal = CalWeightSet.results.find(sVal => sVal.Customer === this._PassDB.Customer.replace(/^0+/, ''));
        var getComponent = await this.fetchOdata("ComponentListReserSet", [new Filter("ProductionOrder", "EQ", this._POId)]);
        var matCodeBom = getComponent.results.find(sVal => sVal.ProductCode.startsWith("I"));
        var getDen = "0.000";
        console.log(this._PassDB)
        var getUnit = await this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", this._PassDB.ProductCode),
        ]);
        var getConvertUnit = "";
        var FoundUnit = getUnit.results.find(sVal => sVal.UoM !== this._PassDB.Unit);
        if (FoundUnit) {
          getConvertUnit = FoundUnit.UoM
        }
        var getConvertQty = await new Promise((resolve, reject) => {
          var setPath =
            "/ConvertUoMSet(ProductCode='" +
            String(this._PassDB.ProductCode) +
            "',Plant='" +
            String(this._Plant) +
            "',Batch='" +
            String("") +
            "',UoMIn='" +
            String(this._PassDB.Unit) +
            "',UoMOut='" +
            String(getConvertUnit) +
            "',QuantityIn=" +
            encodeURIComponent(1 + "m") +
            ",TempDegree=" +
            encodeURIComponent(0 + "m") +
            ",Density=" +
            encodeURIComponent(0 + "m") +
            ",DenDV=" +
            true +
            ")";
          console.log(setPath);
          this._oModel.read(setPath, {
            method: "GET",
            success: (oData) => {
              console.log(oData);
              resolve(oData.QuantityOut);
            },
            error: (oError) => {
              console.log(oError);
              reject(0);
            },
          });
        });
        if (matCodeBom) {

          var test = await new Promise((resolve, reject) => {
            var setPath =
              "/ConvertUoMSet(ProductCode='" +
              String(matCodeBom.ProductCode) +
              "',Plant='" +
              String(matCodeBom.Plant) +
              "',Batch='" +
              String(matCodeBom.Batch) +
              "',UoMIn='" +
              String(matCodeBom.BaseUnit) +
              "',UoMOut='" +
              String("KG") +
              "',QuantityIn=" +
              encodeURIComponent(1 + "m") +
              ",TempDegree=" +
              encodeURIComponent(0 + "m") +
              ",Density=" +
              encodeURIComponent(0 + "m") +
              ",DenDV=" +
              false +
              ")";
            console.log(setPath);
            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {
                console.log(oData);
                resolve(oData.QuantityOut);
              },
              error: (oError) => {
                console.log(oError);
                reject(0);
              },
            });
          });

          getDen = await new Promise((resolve, reject) => {
            var setPath =
              "/GetDensitySet(Material='" +
              matCodeBom.ProductCode +
              "',Plant='" +
              matCodeBom.Plant +
              "',Batch='" +
              matCodeBom.Batch +
              "')";
            console.log(setPath);
            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {
                console.log(oData);
                resolve(oData.Density);
              },
              error: (oError) => {
                reject(0);
              },
            });
          });
          if (parseFloat(getDen) === 0) {
            getDen = await new Promise((resolve, reject) => {
              var setPath =
                "/GetStdDensitySet(Material='" + matCodeBom.ProductCode + "')";
              this._oModel.read(setPath, {
                method: "GET",
                success: (oData) => {
                  console.log(oData);
                  resolve(oData.Density);
                },
                error: (oError) => {
                  console.log(oError);
                  reject("0.000");
                },
              });
            });
          }
          if (matCodeBom.BaseUnit === "KG") {
            weightPerUnit = parseFloat(getConvertQty).toFixed(2);
          } else {
            console.log(parseFloat(getDen) - 0.0011)
            weightPerUnit = parseFloat(getConvertQty) * (parseFloat(getDen) - 0.0011);

            weightPerUnit = weightPerUnit.toFixed(2)

            // this.calculateDecimal(weightPerUnit)
          }
          var foundCal = CalWeightSet.results.filter(sVal => sVal.Customer === this._PassDB.Customer.replace(/^0+/, ''));
          console.log(foundCal)
          let weightRange = null;

          for (let i = 0; i < foundCal.length; i++) {
            let range = foundCal[i];
            let weightFrom = parseFloat(range.WeightFrom);
            let weightTo = parseFloat(range.WeightTo);

            if (weightPerUnit >= weightFrom && weightPerUnit <= weightTo) {
              weightRange = range;
            }
          }

          if (weightRange) {
            // weightLower = parseFloat(weightPerUnit) + this.calculatePercentage(weightPerUnit, -0.1, 0.1);
            if (parseFloat(weightRange.Under) < 0) {
              // weightLower = parseFloat(weightPerUnit) + (parseFloat(weightPerUnit) * parseFloat(-0.1));
              weightLower = parseFloat(weightPerUnit) + (parseFloat(weightPerUnit) * parseFloat(-0.1));
            } else {
              weightLower = parseFloat(weightPerUnit) - (parseFloat(weightPerUnit) * parseFloat(-0.1));
            }

            weightHigher = parseFloat(weightPerUnit) + (parseFloat(weightPerUnit) * parseFloat(0.1));
          }
        }

        console.log("น้ำหนักต่อหน่วย: " + weightPerUnit);
        console.log("ต่ำสุด: " + weightLower);
        console.log("สูงสุด: " + weightHigher);
        this._PassDB["weightPerUnit"] = weightPerUnit;
        this._PassDB["weightLower"] = weightLower.toFixed(2);
        this._PassDB["weightHigher"] = weightHigher.toFixed(2);
        sModel.setProperty("/ProductionOrder", this._PassDB);
        sModel.refresh(true);
        this._HeaderPage.setBusy(false)
        // var getSize = await new Promise((resolve, reject) => {
        //   var setPath = "/GetSizeSet(Material='" + this._PassDB.ProductCode + "')";
        //   this._oModel.read(setPath, {
        //     method: "GET",
        //     success: (oData) => {
        //       console.log(oData);
        //       resolve(oData.Size);
        //     },
        //     error: (oError) => {
        //       console.log(oError);
        //       reject(0);
        //     },
        //   });
        // });


        // var weightPerUnit = parseFloat(getSize) * (parseFloat(getDenStandard) - 0.0011)
        // console.log(weightPerUnit)



      },
      calculateDecimal: function (sValue, sDecimals) {
        let roundedUp = Math.ceil(sValue * Math.pow(10, sDecimals)) / Math.pow(10, sDecimals);

        return roundedUp;
      },

      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            urlParameters: {
              $format: "json",
            },
            success: (oData) => {
              resolve(oData);
            },
            error: (oError) => {
              reject(oError);
            },
          });
        });
      },
      onAttachment: async function (oEvent) {
        var oModel = this.getView().getModel("DetailPo");
        var getProductCode = this._PassDB.ProductCode;
        var urlParameter = {
          LinkedSAPObjectKey: getProductCode,
          BusinessObjectTypeName: 'MARA',
          HarmonizedDocumentType: '',
          SAPObjectType: '',
          SAPObjectNodeType: ''
        };
        var that = this;
        this._AttachModel = this.getOwnerComponent().getModel("API_CV_ATTACHMENT_SRV1");
        var getAttach = new Promise((resolve, reject) => {
          that._AttachModel.callFunction("/GetAllOriginals", {
            method: "GET",
            urlParameters: urlParameter,
            success: function (oData, response) {
              console.log(oData.results)
              resolve(oData.results);
            },
            error: function (req, status, oError) {
              console.log(oError)
              reject([]);
            }
          });
        });

        // oModel.setProperty("/attachList", await getAttach);

        this._attachFile.then(async function (oDialog) {
          that._attachFileDialgo = oDialog;
          var oDialogModel = new JSONModel({
            attachList: await getAttach,
          });
          oDialog.setModel(oDialogModel, "dialog");
          oDialog.open();
        });
        // var result = await getAttach;
        // if (result.length > 0) {
        //   var pdfUrl = "/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/AttachmentContentSet(DocumentInfoRecordDocType='ZM5',DocumentInfoRecordDocNumber='17000000009',DocumentInfoRecordDocVersion='00',DocumentInfoRecordDocPart='000',LogicalDocument='351FCAEE17761EEEB1C6D2A88D58888A',ArchiveDocumentID='351FCAEE17761EEEB1C6D2A88D58C88A',LinkedSAPObjectKey='" + getProductCode + "',BusinessObjectTypeName='MARA')/$value";
        //   sap.m.URLHelper.redirect(pdfUrl, true);

        // } else {
        //   MessageBox.information("not Found");
        // }
      },
      FormatLink: function (sObj) {
        var pdfUrl = "/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/AttachmentContentSet(DocumentInfoRecordDocType='" + sObj.DocumentInfoRecordDocType + "',DocumentInfoRecordDocNumber='" + sObj.DocumentInfoRecordDocNumber + "',DocumentInfoRecordDocVersion='" + sObj.DocumentInfoRecordDocVersion + "',DocumentInfoRecordDocPart='" + sObj.DocumentInfoRecordDocPart + "',LogicalDocument='" + sObj.LogicalDocument + "',ArchiveDocumentID='" + sObj.ArchiveDocumentID + "',LinkedSAPObjectKey='" + sObj.LinkedSAPObjectKey + "',BusinessObjectTypeName='" + sObj.BusinessObjectTypeName + "')/$value";

        return pdfUrl;
      },
      removeLeadingZerost: function (value) {
        return value.replace(/^0+/, '');
      },
      _onCloselAttach: function (sObj) {
        //   sap.m.URLHelper.redirect(pdfUrl, true);
        this._attachFileDialgo.close()
      },
      handleQuickViewPress: function (oEvent) {

        // this._attachFile = Fragment.load({
        //   id: this.createId("addAttachFile"),
        //   name: "zppe0021.view.fragment.attachFile",
        //   controller: this,
        // }).then(function (oDialog) {
        //   oView.addDependent(oDialog);
        //   return oDialog;
        // });
        var that = this;
        var oModel = this.getView().getModel("DetailPo");

        var oButton = oEvent.getSource(),
          oView = this.getView();

        // create popover
        if (!this._pPopover) {
          this._pPopover = Fragment.load({
            id: oView.getId(),
            name: "zppe0021.view.fragment.BomTextPopover",
            controller: this
          }).then(function (oPopover) {
            oView.addDependent(oPopover);
            // oPopover.bindElement("/ProductCollection/0");
            return oPopover;
          });
        }
        this._pPopover.then(function (oPopover) {
          oPopover.setModel(oModel);
          oPopover.openBy(oButton);
        });

        // var oView = this.getView();

        // if (!this._pQuickView) {
        //   this._pQuickView = Fragment.load({
        //     id: this.createId("BomText"),
        //     name: "zppe0021.view.fragment.BomTextPopover",
        //     controller: this
        //   }).then(function (oQuickView) {
        //     oView.addDependent(oQuickView);
        //     return oQuickView;
        //   });
        // }
        // this._pQuickView.then(function (oQuickView) {
        //   oQuickView.setModel(oModel);
        //   oQuickView.open();
        // });
        // this.openQuickView(oEvent, oModel);
      },
      onListPress: function (oEvent) {
        const label = oEvent.getSource().getLabel();
        var getID = oEvent.getSource().getId();
        console.log(oEvent);
        console.log(getID.includes("listGI"));
        let route, routeName;
        switch (true) {
          case getID.includes("listGI"):
            // route = "GI";
            routeName = "RouteGI";

            break;
          case getID.includes("listGR"):
            // route = "GR";
            routeName = "RouteGR";
            break;
          case getID.includes("listFlushing"):
            routeName = "RouteFlushing";
            break;
          case getID.includes("ListDP"):
            routeName = "RouteDamageP";
            // route = "DamageP";
            break;
          case getID.includes("listTC"):
            routeName = "RouteTimeCon";
            break;
          case getID.includes("ListSampling"):
            routeName = "RouteSampling";
            break;
          case getID.includes("Used"):
            routeName = "RouteGRUsed";
            break;
        }
        // var oTargetOptions = {
        //   name: tragetName,
        //   viewId: viewId,
        //   viewName: viewName,
        // };
        // this.oRouter.getTargets().addTarget(tragetName, oTargetOptions);
        // this.oRouter._oRoutes["RouteItem"]._oConfig.target = [];
        // this.oRouter._oRoutes["RouteItem"]._oConfig.target.push(tragetName);
        var passPO;
        console.log(this._PassDB);
        if (this._PassDB.CombinationOrder !== "") {
          if (
            routeName === "RouteGI" ||
            routeName === "RouteFlushing" ||
            routeName === "RouteTimeCon"
          ) {
            var getCombined = this._PassDB.CombinationOrder;
            var ComponentTemp = this._ListPO.find(function (val) {
              return val.ProductionOrder === getCombined;
            });

            passPO = ComponentTemp.ProductionOrder;
            // ComponentTemp.BaseUnit = ComponentTemp.Unit;
            jQuery.sap
              .storage(jQuery.sap.storage.Type.local)
              .put("ListCombineModel", ComponentTemp);
          } else {
            passPO = this._POId;
          }
        } else {
          passPO = this._POId;
        }
        //ถ้ามี combinoRder
        //ถ้า damage มี combinOrder

        var oRouter = this.getOwnerComponent().getRouter();
        oRouter.navTo(routeName, {
          PO: passPO,
          Plant: this._Plant,
          WorkCenter: this._WorkCenter,
          Date: this._SchedDate,
        });
        // this.oRouter.navTo("RouteItem", {
        //   para: this._para,
        //   PO: this._POId,
        //   Item: route,
        // });

        // var oCell = oEvent.getSource().getBindingContext("Product");
        // var PO = oCell.getProperty("productionOrder");
        // this.oRouter.navTo("DetailPO", {
        //   PO: PO,
        // });
      },
    });
  }
);
