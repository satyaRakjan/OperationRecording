sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "zppe0021/baseController/formatValue",
  ],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel, Filter, MessageBox, Fragment, MessageToast, formatValue) {
    "use strict";

    return Controller.extend("zppe0021.controller.DetailPO", {
      formatter: formatValue,

      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this._AttachModel = this.getOwnerComponent().getModel("API_CV_ATTACHMENT_SRV1");
        var oModel = new JSONModel({
          ProductionOrder: "",
          ProductList: [],
          attachList: [],
          SpecList: [],
          EstimateList: "",
          Manufacture: "",
          Expiration: "",
          UpdateStatus: {
            CONT: false,
            SUBM: false,
            TECO: false,
            FinalFlag:false,
          }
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

        this._editOrderDetail = Fragment.load({
          id: this.createId("editOrder"),
          name: "zppe0021.view.fragment.editOrderDetail",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._editFillBatch = Fragment.load({
          id: this.createId("editFillBatch"),
          name: "zppe0021.view.fragment.editFillBatch",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });




        this._SpeceDetail = Fragment.load({
          id: this.createId("SpeceDetail"),
          name: "zppe0021.view.fragment.specDetail",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });


        this._NoteDetail = Fragment.load({
          id: this.createId("NoteDetail"),
          name: "zppe0021.view.fragment.noteDetail",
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
        this._Combine = oEvent.getParameter("arguments").Combine;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._PassDB = jQuery.sap.storage(jQuery.sap.storage.Type.local).get("ListPOModel");
        this._ListPO = jQuery.sap.storage(jQuery.sap.storage.Type.local).get("ProductionOrderList");
        var that = this;

        var setFilter = [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("ProductionOrder", "EQ", this._POId),
        ]
        var getOdata = this.fetchOdata(
          "ProductionOrderListSet",
          setFilter
        );



        getOdata
          .then(
            function (data) {
              if (data.results.length > 0) {
                that._PassDB = data.results[0];
                console.log(that._PassDB)
              }
              that._refreshView();


            }.bind(this)
          )
          .catch(function (oError) {

            that._refreshView();
            console.error(oError);
          });

      },
      _refreshView: async function () {
        // this._PassDB = sPODetail;
        if (this._PassDB.OrderStatus === "TECO" || this._PassDB.OrderStatus === "CLSD") {
          MessageBox.information('"Change" is not allowed (ORD' + this._PassDB.ProductionOrder + ')')
        }
        let setOrder = this._PassDB.ProductionOrder;
        if (this._Combine === " ") {
        } else {
          setOrder = this._Combine;

        }

        var UpdateStatus = await this.findUpdateStatus(setOrder);
        // let temp = ...UpdateStatus;
        var oModel = this.getView().getModel("DetailPo");
        oModel.setProperty("/UpdateStatus", UpdateStatus);
        oModel.setProperty("/UpdateStatusTemp", { ...UpdateStatus });

        console.log( this._PassDB)
        oModel.setProperty("/ProductionOrder", this._PassDB);
        this._HeaderPage = this.getView().byId("DetailPO");
        this._HeaderPage.setBusy(true);



        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("ProductCode", "EQ", this._PassDB.ProductCode),
        ]);

        var geBatchChar = new Promise((resolve, reject) => {
          var setPath =
            "/BatchCharSet(ProductCode='" +
            encodeURIComponent(this._PassDB.ProductCode) +
            "',Batch='" +
            encodeURIComponent(this._PassDB.BatchNo) +
            "')";

          this._oModel.read(setPath, {
            method: "GET",
            success: (oData) => {

              resolve(oData);
            },
            error: (oError) => {
              console.error(oError);
              reject("");
            },
          });
        });

        var that = this;
        await Promise.all([getProductList, geBatchChar])
          .then(async function (results) {
            var getMaterial = results[0].results;
            oModel.setProperty("/ProductList", getMaterial);

            if (getMaterial.length > 0) {

              if (getMaterial[0].EraEXP === "ค.ศ.") {
                that._PassDB["EraEXP"] = "Gregorian";

              } else if (getMaterial[0].EraEXP === "พ.ศ.") {
                that._PassDB["EraEXP"] = "Buddhist";
              } else {
                that._PassDB["EraEXP"] = "";
              }
              if (getMaterial[0].EraMFG === "ค.ศ.") {
                that._PassDB["EraMFG"] = "Gregorian";
              } else if (getMaterial[0].EraMFG === "พ.ศ.") {
                that._PassDB["EraMFG"] = "Buddhist";
              } else {
                that._PassDB["EraMFG"] = "";
              }
              that._PassDB["EXPLabel"] = getMaterial[0].EXPDate;
              that._PassDB["MFGLabel"] = getMaterial[0].MGFDate;


            } else {
              that._PassDB["EXPLabel"] = "";
              that._PassDB["MFGLabel"] = "";
              that._PassDB["EraEXP"] = "";
              that._PassDB["EraMFG"] = "";
            }

            var getExp = results[1];

            that._PassDB["Manufacture"] = getExp.Manufacture;
            that._PassDB["Expiration"] = getExp.Expiration;
            jQuery.sap.storage(jQuery.sap.storage.Type.local).put("ListPOModel", that._PassDB);
            oModel.setProperty("/Manufacture", getExp.Manufacture);
            oModel.setProperty("/Expiration", getExp.Expiration);
            oModel.setProperty("/ProductionOrder", that._PassDB);

          }).catch(function (error) {
            // MessageBox.error(error);
            console.error(error);
          });
        console.log(that._PassDB)
        let getEstimateList = that.fetchOdata("GainLossSet", [
          new Filter("ProductionOrder", "EQ", that._PassDB.ProductionOrder),
          new Filter("OrderType", "EQ", that._PassDB.OrderType),
          // new Filter("Estimate", "EQ", "X"),

        ], false);

        getEstimateList.then(
          function (data) {
            console.log(data)
            // let getLossG = data.results.filter(function (sVal) { return sVal.Estimate != "X" });
            let getEstimate = data.results.filter(function (sVal) { return sVal.Estimate === "X" });
            // oModel.setProperty("/LossGainList", getLossG);
            if (getEstimate && getEstimate.length > 0) {
              oModel.setProperty("/EstimateList", getEstimate[0]);
              console.log(getEstimate[0])

            }


          }.bind(this)
        )
          .catch(function (oError) {

          });





        oModel.refresh(true)

        if (this._PassDB.OrderType === "FL01") {
          // var getConvertQty = await  this._ConvertUom("ID00471-00000","BL-2418121","LOB","L30","205.000","0.8626");
          // 
          await this._CalWeight(oModel);
          jQuery.sap.storage(jQuery.sap.storage.Type.local).put("ListPOModel", this._PassDB);

        } else {
          this._HeaderPage.setBusy(false)
        }

      },
      _refresOdata: function () {
        var getOrder = this.fetchOdata("ProductionOrderListSet", [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("ProductionOrder", "EQ", this._POId),
        ]);
        var that = this;
        getOrder.then(
          function (data) {
            if (data.results.length > 0) {
              that._PassDB = data.results[0];
            }

            that._refreshView();
          }.bind(this)
        )
          .catch(function (oError) {
            that._refreshView();
            console.error(oError);
            // alert(oError);
          });
        // oModel.setProperty("/ProductionOrder", results[2].results[0]);


      },
      _ConvertUom: async function (sMatCode, sBatch, sUnit, sConvertUnit, sQty, sDen) {
        try {
          var getConvertQty = await new Promise((resolve, reject) => {
            var setPath =
              "/ConvertUoMSet(ProductCode='" +
              encodeURIComponent(sMatCode) +
              "',Plant='" +
              encodeURIComponent(this._Plant) +
              "',Batch='" +
              encodeURIComponent(sBatch) +
              "',UoMIn='" +
              encodeURIComponent(sUnit) +
              "',UoMOut='" +
              encodeURIComponent(sConvertUnit) +
              "',QuantityIn=" +
              encodeURIComponent(sQty + "m") +
              ",TempDegree=" +
              encodeURIComponent(0 + "m") +
              ",Density=" +
              encodeURIComponent(sDen + "m") +
              ",DenDV=" +
              true +
              ")";

            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {

                resolve(oData.QuantityOut);
              },
              error: (oError) => {
                console.error(oError);
                reject(0);
              },
            });
          });

          return getConvertQty
        } catch (error) {
          return 0
        }


      },
      _CalWeight: async function (sModel) {
        try {
          var CalWeightSet = await this.fetchOdata("CalWeightSet", [
            // new Filter("Division", "EQ", this._PassDB.Division),
            new Filter("Plant", "EQ", this._Plant),
            new Filter("OrderType", "EQ", this._PassDB.OrderType),
          ]);
          console.log(CalWeightSet)

          var oModel = this.getView().getModel("DetailPo");
          var getProductList = oModel.getProperty("/ProductList");
          var passPO;
          if (this._PassDB.CombinationOrder !== "") {
            var getCombined = this._PassDB.CombinationOrder;
            var ComponentTemp = this._ListPO.find(function (val) {
              return val.ProductionOrder === getCombined;
            });


            passPO = this._Combine;


          } else {
            passPO = this._POId;
          }

          var foundProduct = getProductList.find(sVal => sVal.ProductCode === this._PassDB.ProductCode);
          var weightPerUnit = 0.000;
          console.log(foundProduct)
          // var foundCal = CalWeightSet.results.find(sVal => sVal.Customer === this._PassDB.Customer.replace(/^0+/, ''));
          var getComponent = await this.fetchOdata("ComponentListReserSet", [new Filter("ProductionOrder", "EQ", passPO)]);
          var matCodeBom = getComponent.results.filter(val => parseFloat(val.RequirementQty) > 0);
          matCodeBom = matCodeBom.sort((a, b) => {
            if (a.OrderItem < b.OrderItem) {
              return -1;
            }
            if (a.OrderItem > b.OrderItem) {
              return 1;
            }
            return 0; // equal
          });

          matCodeBom = matCodeBom.find(sVal => sVal.ProductCode.startsWith("F") || sVal.ProductCode.startsWith("I") || sVal.ProductCode.startsWith("S") || sVal.ProductCode.startsWith("R"));
          console.log(matCodeBom)
          var getDen = "0.000";

          var getUnit = await this.fetchOdata("MatAddUoMSet", [
            new Filter("Material", "EQ", this._PassDB.ProductCode),
          ]);

          var getConvertUnit = "";

          var FoundUnit = getUnit.results.find(sVal => sVal.UoM !== this._PassDB.Unit);
          console.log(getUnit)
          console.log(FoundUnit)
          if (FoundUnit) {
            getConvertUnit = FoundUnit.UoM
          }
          // var getConvertQty = await this._ConvertUom(this._PassDB.ProductCode, "", this._PassDB.Unit, getConvertUnit, 1, 0);



          if (matCodeBom) {
            this._PassDB["matCodeBom"] = matCodeBom.ProductCode;
            this._PassDB["PlantBom"] = matCodeBom.Plant;
            this._PassDB["BatchBom"] = matCodeBom.Batch;

            if (matCodeBom.Batch) {
              //ถ้าไม่มี Den ยังไม่มี ฺBatch I* R* ให้เป็น 0 ได้เลยตามนี้ 

              getDen = await new Promise((resolve, reject) => {
                var setPath =
                  "/GetDensitySet(Material='" +
                  encodeURIComponent(matCodeBom.ProductCode) +
                  "',Plant='" +
                  encodeURIComponent(matCodeBom.Plant) +
                  "',Batch='" +
                  encodeURIComponent(matCodeBom.Batch) +
                  "')";

                this._oModel.read(setPath, {
                  method: "GET",
                  success: (oData) => {
                    console.log(oData)
                    resolve(oData.Density30);
                  },
                  error: (oError) => {
                    console.error(oError)
                    reject(0);
                  },
                });
              });



            } else {
              getDen = 0;
            }

            this._PassDB["originDen"] = getDen;
            this._PassDB["DA"] = getDen;
            if (parseFloat(getDen) > 0) {
              this._PassDB["DA"] = (parseFloat(getDen) - 0.0011).toFixed(4);

            }
            if (foundProduct) {
              weightPerUnit = parseFloat(foundProduct.L_KG);

              if (this._PassDB.ProductCode.charAt(8) === 'L' || this._PassDB.ProductCode.charAt(8) === '0' || this._PassDB.ProductCode.charAt(8) === '-') {
                  weightPerUnit = parseFloat(weightPerUnit) * (parseFloat(getDen) - 0.0011);
                  // console.log(weightPerUnit)
                  // weightPerUnit = Math.round(weightPerUnit * 10000) / 10000;
                    // console.log(weightPerUnit)
                  console.log(true)
              } else {
                  // console.log("It is not L");
              }
             this.findWeightRange(weightPerUnit, CalWeightSet, matCodeBom, foundProduct);


            } else {
              this._PassDB["weightPerUnit"] = 0;
              this._PassDB["weightLower"] = 0;
              this._PassDB["weightHigher"] = 0;
            }

            // if (this._PassDB.MRPController === "F60" && foundProduct) {

            //   weightPerUnit = parseFloat(foundProduct.L_KG);
            //   this.findWeightRange(weightPerUnit, CalWeightSet, matCodeBom, foundProduct);
            // } else {
            //   if (this._PassDB.Unit === "CAR" && foundProduct) {

            //     weightPerUnit = parseFloat(foundProduct.L_KG);
            //     if (matCodeBom.BaseUnit === "KG") {
            //       weightPerUnit = parseFloat(foundProduct.L_KG);
            //       this.findWeightRange(weightPerUnit, CalWeightSet, matCodeBom, foundProduct);
            //     } else {
            //       if (parseFloat(getDen) > 0) {
            //         weightPerUnit = parseFloat(weightPerUnit) * (parseFloat(getDen) - 0.0011);
            //         weightPerUnit = Math.round(weightPerUnit * 10000) / 10000;
            //         this.findWeightRange(weightPerUnit, CalWeightSet, matCodeBom, foundProduct);
            //       } else {
            //         this._PassDB["weightPerUnit"] = 0;
            //         this._PassDB["weightLower"] = 0;
            //         this._PassDB["weightHigher"] = 0;
            //       }
            //     }

            //   } else if (this._PassDB.Unit === "L30" && foundProduct) {

            //     weightPerUnit = parseFloat(foundProduct.L_KG)
            //     if (parseFloat(getDen) > 0) {
            //       weightPerUnit = parseFloat(weightPerUnit) * (parseFloat(getDen) - 0.0011);
            //       weightPerUnit = Math.round(weightPerUnit * 10000) / 10000;
            //     }
            //     this.findWeightRange(weightPerUnit, CalWeightSet, matCodeBom, foundProduct);
            //   } else if (this._PassDB.Unit === "KG" || this._PassDB.Unit === "EA") {
            //     if (getConvertUnit === "KG") {
            //       if (parseFloat(getDen) > 0) {
            //         if (foundProduct) {
            //           if (parseFloat(foundProduct.L_KG) > 0) {
            //             weightPerUnit = parseFloat(foundProduct.L_KG);
            //           } else {
            //             weightPerUnit = parseFloat(getConvertQty);
            //           }

            //         } else {
            //           weightPerUnit = parseFloat(getConvertQty);

            //         }

            //         this.findWeightRange(weightPerUnit, CalWeightSet, matCodeBom, foundProduct);
            //       } else {

            //         this._PassDB["weightPerUnit"] = 0;
            //         this._PassDB["weightLower"] = 0;
            //         this._PassDB["weightHigher"] = 0;
            //       }
            //     } else {

            //       if (parseFloat(getDen) > 0) {

            //         weightPerUnit = parseFloat(getConvertQty) * (parseFloat(getDen) - 0.0011);
            //         weightPerUnit = Math.round(weightPerUnit * 10000) / 10000;
            //         this.findWeightRange(weightPerUnit, CalWeightSet, matCodeBom, foundProduct);
            //       } else {

            //         this._PassDB["weightPerUnit"] = 0;
            //         this._PassDB["weightLower"] = 0;
            //         this._PassDB["weightHigher"] = 0;
            //       }



            //     }


            //   } else {

            //     if (matCodeBom.BaseUnit === "KG") {
            //       weightPerUnit = parseFloat(getConvertQty);
            //       this.findWeightRange(weightPerUnit, CalWeightSet, matCodeBom, foundProduct);
            //     } else {
            //       if (parseFloat(getDen) > 0) {

            //         weightPerUnit = parseFloat(getConvertQty) * (parseFloat(getDen) - 0.0011);
            //         weightPerUnit = Math.round(weightPerUnit * 10000) / 10000;
            //         this.findWeightRange(weightPerUnit, CalWeightSet, matCodeBom, foundProduct);
            //       } else {

            //         this._PassDB["weightPerUnit"] = 0;
            //         this._PassDB["weightLower"] = 0;
            //         this._PassDB["weightHigher"] = 0;
            //       }

            //     }
            //   }


            // }

          }
        } catch (error) {
          console.error(error)
        }

        sModel.setProperty("/ProductionOrder", this._PassDB);
        sModel.refresh(true);
        this._HeaderPage.setBusy(false)

      },
      findWeightRange: function (sWeightPerUnit, sCalWeightSet, sMatCodeBom, sProductList) {
        var weightLower = 0.000;
        var weightHigher = 0.000;
        var weightPerUnit = sWeightPerUnit;
        var CalWeightSet = sCalWeightSet;
        var matCodeBom = sMatCodeBom;
        var decimalLenght = 100;
        let setFixed = 0;
        if (sProductList.ProdSchProfile === "FL01") {
          decimalLenght = 100;
          setFixed = 2;
        } else if (sProductList.ProdSchProfile === "FL02") {
          decimalLenght = 1000;
          setFixed = 3;

        }

        // this._PassDB["weightPerUnit"] = weightPerUnit.toFixed(decimalLenght);
        // 

        // if(this._PassDB.Family)
        // this._PassDB["DA"] = (parseFloat(getDen) - 0.0011).toFixed(4);
        //ถ้าไม่มี Den ยังไม่มี ฺBatch I* R* ให้เป็น 0 ได้เลยตามนี้ 


        if (matCodeBom.MRPController.startsWith('I') || matCodeBom.MRPController.startsWith('R') || matCodeBom.MRPController.startsWith('F')) {

          var foundCal = [], foundCustomer, NofoundCustomer, foundPrdType;
          if (this._PassDB.Division.length > 0) {
            foundCal = CalWeightSet.results.filter(sVal => sVal.Division === this._PassDB.Division);
            console.log(foundCal)

            if (foundCal && foundCal.length > 0) {

              if (this._PassDB.Family.length > 0) {
                foundPrdType = foundCal.filter(sVal => sVal.FamilyPSP === this._PassDB.Family);
                console.log(foundPrdType)
                if (foundPrdType.length > 0) {
                  foundCal = foundPrdType;
                  if (this._PassDB.OwnerShip.length > 0) {
                    foundCal = this.foundOwnerShip(foundCal, this._PassDB.OwnerShip);
                  } else {
                    foundCal = foundCal.filter(sVal => sVal.Division === "" && sVal.Customer === "");
                  }
                } else {
                  foundCal = foundCal.filter(sVal => sVal.FamilyPSP === "");
                  if (this._PassDB.OwnerShip.length > 0) {
                    foundCal = this.foundOwnerShip(foundCal, this._PassDB.OwnerShip);

                  } else {
                    // foundCal = CalWeightSet.results.filter(sVal => sVal.Division === "" && sVal.Customer === "");
                  }
                }

              } else {
                foundCal = foundCal.filter(sVal => sVal.FamilyPSP === "");
                if (this._PassDB.OwnerShip.length > 0) {

                  foundCal = this.foundOwnerShip(foundCal, this._PassDB.OwnerShip);
                  console.log(foundCal)

                } else {
                  console.log(foundCal)

                }
              }

            } else {

              foundCal = CalWeightSet.results.filter(sVal => sVal.Division === "");
              console.log(foundCal)
              console.log(this._PassDB.Family)
              if (this._PassDB.Family.length > 0) {
                foundPrdType = foundCal.filter(sVal => sVal.FamilyPSP === this._PassDB.Family);
                console.log(foundPrdType)
                if (foundPrdType.length > 0) {
                  foundCal = foundPrdType;
                  if (this._PassDB.OwnerShip.length > 0) {
                    foundCal = this.foundOwnerShip(foundCal, this._PassDB.OwnerShip);
                  } else {
                    foundCal = foundCal.filter(sVal => sVal.Division === "" && sVal.Customer === "");
                  }
                } else {
                  foundCal = foundCal.filter(sVal => sVal.FamilyPSP === "");
                  if (this._PassDB.OwnerShip.length > 0) {
                    foundCal = this.foundOwnerShip(foundCal, this._PassDB.OwnerShip);

                  } else {
                    foundCal = foundCal.filter(sVal => sVal.Division === "" && sVal.Customer === "");
                  }
                }
              } else {
                foundCal = foundCal.filter(sVal => sVal.FamilyPSP === "");
                if (this._PassDB.OwnerShip.length > 0) {
                  foundCal = this.foundOwnerShip(foundCal, this._PassDB.OwnerShip);


                } else {
                  foundCal = foundCal.filter(sVal => sVal.Division === "" && sVal.Customer === "");
                }
              }


            }

          } else {

            foundCal = CalWeightSet.results.filter(sVal => sVal.Division === "");
            if (foundCal && foundCal.length > 0) {
              if (this._PassDB.Family.length > 0) {
                foundPrdType = foundCal.filter(sVal => sVal.FamilyPSP === this._PassDB.Family);
                if (foundPrdType.length > 0) {
                  foundCal = foundPrdType;
                  if (this._PassDB.OwnerShip.length > 0) {
                    foundCal = this.foundOwnerShip(foundCal, this._PassDB.OwnerShip);
                  } else {
                    foundCal = foundCal.filter(sVal => sVal.Division === "" && sVal.Customer === "");
                  }
                } else {
                  foundCal = foundCal.filter(sVal => sVal.FamilyPSP === "");
                  if (this._PassDB.OwnerShip.length > 0) {
                    foundCal = this.foundOwnerShip(foundCal, this._PassDB.OwnerShip);

                  } else {
                    foundCal = foundCal.filter(sVal => sVal.Division === "" && sVal.Customer === "");
                  }
                }

              } else {
                foundCal = foundCal.filter(sVal => sVal.FamilyPSP === "");
                if (this._PassDB.OwnerShip.length > 0) {
                  foundCal = this.foundOwnerShip(foundCal, this._PassDB.OwnerShip);

                } else {
                  foundCal = foundCal.filter(sVal => sVal.Division === "" && sVal.Customer === "");
                }
              }

            }
          }



          let weightRange = null;
          if (foundCal && foundCal.length === 1) {
            weightRange = foundCal[0];
          } else {
            if (foundCal) {
              for (let i = 0; i < foundCal.length; i++) {
                let range = foundCal[i];
                let weightFrom = parseFloat(range.WeightFrom);
                let weightTo = parseFloat(range.WeightTo);

                if (sProductList.L_KG >= weightFrom && sProductList.L_KG <= weightTo) {
                  weightRange = range;
                  // 
                } else {
                  // 
                }
              }
            }

          }
          console.log(sProductList.L_KG)
          console.log(foundCal);
          console.log(weightRange);
          if (weightRange) {

            if (parseFloat(weightRange.SpecialCon) > 0) {

              weightPerUnit = parseFloat(weightRange.SpecialCon) * parseFloat(weightPerUnit);
              //  
              //  weightPerUnit = weightPerUnit
            }
            console.log(weightPerUnit)
            console.log(weightPerUnit)
            if (weightRange.CalType == "1") {
              if (parseFloat(weightRange.Under) < 0) {

                weightLower = parseFloat(weightPerUnit) + ((parseFloat(weightPerUnit) * parseFloat(weightRange.Under)) / 100);
              } else {
                weightLower = parseFloat(weightPerUnit) - ((parseFloat(weightPerUnit) * parseFloat(weightRange.Under)) / 100);
              }

              weightHigher = parseFloat(weightPerUnit) + ((parseFloat(weightPerUnit) * parseFloat(weightRange.Over)) / 100);

            } else if (weightRange.CalType == "2") {

              weightLower = parseFloat(weightPerUnit) - parseFloat(weightRange.Under);
              weightHigher = parseFloat(weightPerUnit) + parseFloat(weightRange.Over);

            }

            // if (this._PassDB.Family === "FAMILY-10" || this._PassDB.Family === "FAMILY-13") {

            //   weightLower = weightPerUnit - (weightPerUnit * (0 / 100)) ;
            // }
            // var decimalWeight =
            // this._PassDB["weightPerUnit"] = weightPerUnit.toFixed(decimalLenght);

            const DisplayWeightPerUnit = Math.round((weightPerUnit + Number.EPSILON) * decimalLenght) / decimalLenght;
            const CalWeightLower = Math.round((weightLower + Number.EPSILON) * decimalLenght) / decimalLenght;
            const CalWeightHigher =  Math.round((weightHigher + Number.EPSILON) * decimalLenght) / decimalLenght;
            this._PassDB["weightPerUnit"] = DisplayWeightPerUnit.toFixed(setFixed);
            this._PassDB["weightLower"] = CalWeightLower.toFixed(setFixed);
            this._PassDB["weightHigher"] =  CalWeightHigher.toFixed(setFixed);
            // this._PassDB["weightLower"] = weightLower.toFixed(decimalLenght);
            // this._PassDB["weightHigher"] = weightHigher.toFixed(decimalLenght);
          }
        } else {
          this._PassDB["weightPerUnit"] = 0;
          this._PassDB["weightLower"] = 0;
          this._PassDB["weightHigher"] = 0;

        }



      },
      foundOwnerShip: function (sCalWeight, sOwnwerShip) {
        var foundCustomer = sCalWeight.filter(sVal => sVal.Customer === sOwnwerShip.replace(/^0+/, ''));
        if (foundCustomer.length > 0) {
          // foundCal = foundCustomer
          return foundCustomer;
        } else {
          var NofoundCustomer = sCalWeight.filter(sVal => sVal.Customer === "");
          if (NofoundCustomer.length > 0) {
            return NofoundCustomer;
            // foundCal = NofoundCustomer;
          }
        }
      },
      // formatActivity:function(sTECO,sState){
      //   if(sTECO === "TECO"){
      //     return false
      //   }else{

      //     return sState
      //   }

      // },
      formatDateLabel: function (sOrderType, sLabel, sText) {

        if (sOrderType === "FL01") {
          if (sLabel) {
            return sLabel;
          } else {
            return "-"
          }
        } else {
          if (sLabel) {
            return sLabel;
          } else {
            return sText;
          }
        }
      },
      formatDate: function (sDate, EraMFG) {
        var oDateFormat;
        if (EraMFG) {
          var setDateDes;
          if (EraMFG === "Gregorian") {
            setDateDes = "ค.ศ.";
          } else if (EraMFG === "Buddhist") {
            setDateDes = "พ.ศ."
          }

          oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
            format: "yMMMd",
            pattern: "dd/MM/YYYY",
            calendarType: EraMFG, // Call a method to get calendarType dynamically
            style: 'long',
            strictParsing: true
          });

          return setDateDes + " " + oDateFormat.format(new Date(sDate));
        } else {
          oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
            format: "yMMMd",
            pattern: "dd/MM/YYYY",
            calendarType: "Gregorian", // Call a method to get calendarType dynamically
            style: 'long',
            strictParsing: true
          });
          return oDateFormat.format(new Date(sDate));
        }
        // return sDate;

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
              console.log(oError)
              reject({ results: [] });
            },
          });
        });
      },

      findUpdateStatus: async function (sPO) {
        try {
          var getUpdateStatus = new Promise((resolve, reject) => {
            var setPath =
              "/UpdateStatusSet(ProductionOrder='" +
              String(sPO) +
              "')";
            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {
                console.log(oData)
                resolve(oData);
              },
              error: (oError) => {
                console.log(oError)
                reject({
                  CONT: false,
                  SUBM: false,
                  TECO: false,
                  FinalFlag:false
                });
              },
            });
          });
          return getUpdateStatus
        } catch (error) {
          MessageBox.Error(error);
          return "";
        }

      },

      SpecePress: async function (oEvent) {
        var getQCSpec = await this.fetchOdata("QCSpecSet", [
          // new Filter("Plant", "EQ", this._Plant),
          new Filter("ProductionOrder", "EQ", this._POId),
        ]);


        var oModel = this.getView().getModel("DetailPo");
        oModel.set

        oModel.setProperty("/SpecList", getQCSpec.results);
        var that = this;
        var oView = this.getView();
        this._SpeceDetail.then(async function (oDialog) {
          that._editOrderDialgo = oDialog;
          oView.addDependent(oDialog);

          oDialog.open();
        });

      },
      NotePress: async function (oEvent) {
        var oModel = this.getView().getModel("DetailPo");
        var that = this;
        var oView = this.getView();
        var copieDb = { ...this._PassDB }
        var oDialogModel = new JSONModel(
          copieDb
        );
        this._NoteDetail.then(async function (oDialog) {
          that._editOrderDialgo = oDialog;
          oView.addDependent(oDialog);
          oDialog.setModel(oDialogModel, "Note");
          oDialog.open();
        });

      },
      _onSaveNote: function (oEvent) {
        var textAreaInput = Fragment.byId(this.createId("NoteDetail"), "textAreaInput");

        var object = {
          Order: this._PassDB.ProductionOrder,
          OrderItem: '',
          OriginOrder: '',
          OrderQty: null,
          LongText: textAreaInput.getValue(),
          Sloc: '',
          Batch: ''
        }
        var that = this;
        MessageBox.confirm("คุณแน่ใจที่จะอัพเดท Production Note.", {
          actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
          emphasizedAction: MessageBox.Action.OK,
          onClose: function (sAction) {
            if (sAction === "OK") {
              that._oModel.create("/OrderDataUpdateSet", object, {
                success: (oData, res) => {

                  if (res.statusText === "Created") {
                    MessageBox.success("อัพเดทสำเร็จ");
                  } else {
                    MessageBox.success(res.statusText);
                  }
                  that._onCancelNote();
                  that._refresOdata();
                },
                error: (oError) => {
                  MessageBox.error("อัพเดทไม่สำเร็จ");
                  that._onCancelNote();
                  console.error(oError);
                },
              });
            } else {
              // that._onCancelNote();
            }
          }
        });


      },
      onSubmitPress: function (oEvent) {

        var that = this;
        var setOrder = this._PassDB.ProductionOrder;
        if (this._Combine === " ") {
        } else {
          setOrder = this._Combine;

        }

        var object = {
          ProductionOrder: setOrder,
          SUBM: true,
          SUBM_X: true
        }

        MessageBox.warning("คุณแน่ใจที่จะส่ง Submit Status หรือไม่", {
          actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
          emphasizedAction: MessageBox.Action.OK,
          onClose: function (sAction) {
            if (sAction === "OK") {

              that._oModel.create("/UpdateStatusSet", object, {
                success: (oData, res) => {

                  if (oData.Return.Type === "S") {
                    MessageBox.success("อัพเดทสำเร็จ");
                  } else {
                    MessageBox.error(oData.Return.Message);
                  }
                  // if (res.statusText === "Created") {
                  //   MessageBox.success("อัพเดทสำเร็จ");
                  // } else {
                  //   MessageBox.success(res.statusText);
                  // }
                  that._refresOdata();
                },
                error: (oError) => {
                  MessageBox.error("อัพเดทไม่สำเร็จ");
                  console.error(oError);
                },
              });
            }
          },
          dependentOn: this.getView()
        });

      },
      handleLiveChange: function (oEvent) {

        var textAreaDisplay = Fragment.byId(this.createId("NoteDetail"), "textAreaDisplay");
        var sValue = oEvent.getParameter("value");
        var setText;

        setText = this._PassDB.LongText + '\r\n' + sValue;
        textAreaDisplay.setValue(setText);
        // if(sValue !== ""){

        // }else{
        //    setText =  this._PassDB.BOMText + oEvent.getSource().getLastValue();
        //    
        //   textAreaDisplay.setValue(setText);
        // }

      },
      _onNewLine: function (oEvent) {
        var textAreaDisplay = Fragment.byId(this.createId("NoteDetail"), "textAreaInput");
        var setText = textAreaDisplay.getValue() + '\r\n';
        textAreaDisplay.setValue(setText);

      },
      onEditOrder: async function (oEvent) {
        var oModel = this.getView().getModel("DetailPo");
        var that = this;
        var oView = this.getView();

        var copieDb = { ...this._PassDB }
        var oDialogModel = new JSONModel(
          copieDb
        );


        this._editOrderDetail.then(async function (oDialog) {
          that._editOrderDialgo = oDialog;
          oView.addDependent(oDialog);
          oDialog.setModel(oDialogModel, "Order");

          oDialog.open();
        });

      },
      onEditFillBatch: async function (oEvent) {
        var oModel = this.getView().getModel("DetailPo");
        var that = this;
        var oView = this.getView();

        var copieDb = { ...this._PassDB }
        var oDialogModel = new JSONModel(
          copieDb
        );


        this._editFillBatch.then(async function (oDialog) {
          that._editOrderDialgo = oDialog;
          oView.addDependent(oDialog);
          oDialog.setModel(oDialogModel, "Order");

          oDialog.open();
        });

      },
      _onSaveEdit: function (sEvent, sType) {
          let object = {
            Order: this._PassDB.ProductionOrder,
          } 
          let Message ;

        if (sType === "TotalQty") {
          var totalQty = Fragment.byId(this.createId("editOrder"), "totalQty");

          object = {
            Order: this._PassDB.ProductionOrder,
            OrderItem: '',
            OriginOrder: '',
            OrderQty: parseFloat(totalQty.getValue()).toString(),
            LongText: '',
            Sloc: '',
            Batch: ''
          }
          Message = "คุณแน่ใจที่จะแก้ไข Total Qty."
    
        } else if (sType === "FillBatch") {
          var FillBatchText = Fragment.byId(this.createId("editFillBatch"), "FillBatch");
           object = {
            Order: this._PassDB.ProductionOrder,
            FillBatch: FillBatchText.getValue(),
         
          }

            Message = "คุณแน่ใจที่จะแก้ไข Fill Batch."

        }

        var that = this;
          MessageBox.confirm(Message, {
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            emphasizedAction: MessageBox.Action.OK,
            onClose: function (sAction) {
              if (sAction === "OK") {
                that._oModel.create("/OrderDataUpdateSet", object, {
                  success: (oData, res) => {

                    if (res.statusText === "Created") {
                      MessageBox.success("อัพเดทสำเร็จ");
                    } else {
                      MessageBox.success(res.statusText);
                    }
                    that._onCancelButtonPress();
                    // MessageBox.success("อัพเดทสำเร็จ");
                    that._refresOdata();
                  },
                  error: (oError) => {
                    MessageBox.error("อัพเดทไม่สำเร็จ");
                    that._onCancelButtonPress();
                    console.error(oError);
                  },
                });
              } else {
              }
            }
          });



      },
      _onCancelNote: function () {
        var textAreaInput = Fragment.byId(this.createId("NoteDetail"), "textAreaInput");
        textAreaInput.setValue("")
        this._editOrderDialgo.close();
      },
      _onCancelButtonPress: function (sEvent) {
        // var inPutDialog = Fragment.byId(
        //   this.createId("addPoFragment"),
        //   "ProductCodeIuput"
        // );
        // inPutDialog.setValue();
        this._editOrderDialgo.close();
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
        var getAttach = await new Promise((resolve, reject) => {
          that._AttachModel.callFunction("/GetAllOriginals", {
            method: "GET",
            urlParameters: urlParameter,
            success: async function (oData, response) {
              resolve(oData.results);
            },
            error: function (req, status, oError) {
              console.error(oError)
              reject([]);
            }
          });
        });

        var listAttach = [];

        await Promise.all(Object.entries(getAttach).map(async ([key, sAttach]) => {
          try {
            const getStatus = await new Promise((resolve, reject) => {
              that._AttachModel.read(`/A_DocumentInfoRecordAttch(DocumentInfoRecordDocType='${sAttach.DocumentInfoRecordDocType}',DocumentInfoRecordDocNumber='${sAttach.DocumentInfoRecordDocNumber}',DocumentInfoRecordDocVersion='${sAttach.DocumentInfoRecordDocVersion}',DocumentInfoRecordDocPart='${sAttach.DocumentInfoRecordDocPart}')`, {
                method: "GET",
                success: function (oData, response) {
                  resolve(oData.ExternalDocumentStatus);
                },
                error: function (req, status, oError) {
                  console.error(oError);
                  reject("90");
                }
              });
            });

            if (getStatus === "10") {
              listAttach.push(sAttach);
            }
          } catch (error) {
            console.error('Error fetching status:', error);
          }
        }));




        oModel.setProperty("/attachList", listAttach);

        this._attachFile.then(async function (oDialog) {
          that._attachFileDialgo = oDialog;
          var oDialogModel = new JSONModel({
            attachList: listAttach,
          });
          oDialog.setModel(oDialogModel, "dialog");
          oDialog.open();
        });

      },
      fileAttachPress: function (oEvent) {

        var getObject = oEvent.getParameters("object")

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

      },
      onSwitchChange: async function (oEvent) {
        const oModel = this.getView().getModel("DetailPo");
        const getCONT = oModel.getProperty("/UpdateStatusTemp/CONT");
        const getFinal= oModel.getProperty("/UpdateStatusTemp/FinalFlag");
        const getState = oEvent.getParameter("state");
        // var getState = oEvent.getSource().getState();
        var that = this;
        var setOrder = this._PassDB.ProductionOrder;
        if (this._Combine === " ") {
        } else {
          setOrder = this._Combine;

        }

        var object = {
          ProductionOrder: setOrder,
          CONT: getState,
          CONT_X:true
        }

        MessageBox.warning("คุณแน่ใจที่จะส่ง Filling  Status หรือไม่", {
          actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
          emphasizedAction: MessageBox.Action.OK,
          onClose: function (sAction) {
            if (sAction === "OK") {

              that._oModel.create("/UpdateStatusSet", object, {
                success: (oData, res) => {
                  console.log(oData)
                  if (oData.Return.Type === "S") {
                    MessageBox.success("อัพเดทสำเร็จ");
                  } else {
                    MessageBox.error(oData.Return.Message);
                  }

                  that._refresOdata();
                },
                error: (oError) => {
                  MessageBox.error("อัพเดทไม่สำเร็จ");
                  console.error(oError);
                  oModel.setProperty("/UpdateStatus/CONT", getCONT);
                  oModel.refresh(true);
                },
              });
            } else {
              oModel.setProperty("/UpdateStatus/CONT", getCONT);
              oModel.refresh(true);
              // getState.getSource().setState(getCONT)


            }
          },
          dependentOn: this.getView()
        });


      },
      onFinalFlag : async function (oEvent) {
        const oModel = this.getView().getModel("DetailPo");
        const getCONT = oModel.getProperty("/UpdateStatusTemp/CONT");
        const getFinal= oModel.getProperty("/UpdateStatusTemp/FinalFlag");
        // const getState = oEvent.getParameter("selected");
        var getState = oEvent.getSource().getSelected();
        var that = this;
        var setOrder = this._PassDB.ProductionOrder;
        if (this._Combine === " ") {
        } else {
          setOrder = this._Combine;

        }

        var object = {
          ProductionOrder: setOrder,
          FinalFlag: getState,
          FinalFlag_X:true
        }
        console.log(object)

        MessageBox.warning("คุณแน่ใจที่จะส่ง FinalFlag Status หรือไม่", {
          actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
          emphasizedAction: MessageBox.Action.OK,
          onClose: function (sAction) {
            if (sAction === "OK") {

              that._oModel.create("/UpdateStatusSet", object, {
                success: (oData, res) => {
                  console.log(oData)
                  if (oData.Return.Type === "S") {
                    MessageBox.success("อัพเดทสำเร็จ");
                  } else {
                    MessageBox.error(oData.Return.Message);
                  }

                  that._refresOdata();
                },
                error: (oError) => {
                  MessageBox.error("อัพเดทไม่สำเร็จ");
                  console.error(oError);
                  oModel.setProperty("/UpdateStatus/FinalFlag", getFinal);
                  oModel.refresh(true);
                },
              });
            } else {
              oModel.setProperty("/UpdateStatus/FinalFlag", getFinal);
              oModel.refresh(true);
              // getState.getSource().setState(getCONT)


            }
          },
          dependentOn: this.getView()
        });



      },
      onListPress: async function (oEvent) {
        const label = oEvent.getSource().getLabel();
        var getID = oEvent.getSource().getId();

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
        if (this._PassDB.CombinationOrder !== "") {
          if (
            routeName === "RouteGI" ||
            routeName === "RouteFlushing" ||
            routeName === "RouteTimeCon"
          ) {
            var getCombined = this._PassDB.CombinationOrder;
            var getCombineOrder = await this.fetchOdata("ProductionOrderListSet", [
              new Filter("Plant", "EQ", this._Plant),
              new Filter("ProductionOrder", "EQ", getCombined),
            ]);
            var that = this;

            if (getCombineOrder.results.length > 0) {
              jQuery.sap.storage(jQuery.sap.storage.Type.local).put("ListCombineModel", getCombineOrder.results[0]);
              passPO = getCombineOrder.results[0].ProductionOrder
            }
            // getCombineOrder.then(
            //   function (data) {
            //     con
            //     if(data.results.length > 0){
            //       that._PassDB = data.results[0];
            //     }

            //     // that._refreshView();
            //   }.bind(this)
            // )

            // var ComponentTemp = this._ListPO.find(function (val) {
            //   return val.ProductionOrder === getCombined;
            // });

            // passPO = ComponentTemp.ProductionOrder;
            // jQuery.sap
            //   .storage(jQuery.sap.storage.Type.local)
            //   .put("ListCombineModel", ComponentTemp);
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
          PO: this._POId,
          Combine: this._Combine,
          Plant: this._Plant,
          WorkCenter: this._WorkCenter,
          Date: this._SchedDate,
        });

      },
    });
  }
);
