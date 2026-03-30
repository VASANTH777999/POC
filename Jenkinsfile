@Library("shared-library") _

pipeline{

    agent{
      docker{
        image 'sonarqube-runner:v1'
        args  '-u 0:0 --net host --privileged -v /var/run/docker.sock:/var/run/docker.sock --dns=152.63.1.50'
      } 
    }
    
    options{
      timestamps()
      timeout(time: 1, unit: 'HOURS')
      buildDiscarder logRotator(numToKeepStr: '5')
	  disableConcurrentBuilds()
    }
    environment{
        SEC_ENV_VAL='prod'
    }
    
  stages{

    stage("Pipeline Metadata"){
      steps{
          gitMetadata()
        }
    }

    stage("Fetching Secrets"){
      steps{
          fetchSonarSecret()
        }
    }

    stage('SonarQube Analysis (SAST)'){
      steps {
          sonarScan(sonarqube_token: "$SONARQUBE_TOKEN", envvalue: "$SEC_ENV_VAL")
      }
    }

  stage('SonarQube (SAST) Quality Gate'){
      steps {
         sonarScanQualityGate()
      }
    }
    
    stage('Software Composition Analysis'){
      steps {
          scaScan()
      }
    } 
    
    stage('Dependency Track Publisher'){
      steps {
          scaDependencyTrackPublisher(sca_key: "$SCA_SCAN_KEY", envvalue: "$SEC_ENV_VAL")
      }
    } 
  }  
  post {
    success {
      postSonarPipelineSuccess()
    }
    failure {
      postSonarPipelineFailure()
    }
    cleanup{
        cleanWs()
    }
  }
}
